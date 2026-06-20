const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const { checkDailyQuestCompletion, getStreakBonus } = require('../lib/quest');
const { checkBadges } = require('../lib/badges');
const { createNotification } = require('../lib/notifications');

const router = express.Router();

// ── POST /api/progress/update ─────────────────────────────────
// Updates the user's reading position in a book.
// Call this every time the user turns a page in the reader.
// Body: { book_id, current_page }
router.post('/update', authenticate, async (req, res, next) => {
  try {
    const { book_id, current_page } = req.body;

    if (!book_id || current_page === undefined) {
      return res.status(400).json({ error: 'book_id and current_page are required.' });
    }

    // Fetch total pages to compute completion %
    const { data: book, error: bookError } = await supabaseAdmin
      .from('books')
      .select('total_pages')
      .eq('id', book_id)
      .single();

    if (bookError) return res.status(404).json({ error: 'Book not found.' });

    // Check existing progress to ensure user moved forward
    const { data: existingProgress } = await supabaseAdmin
      .from('user_book_progress')
      .select('current_page, last_read_at')
      .eq('user_id', req.user.id)
      .eq('book_id', book_id)
      .single();

    if (existingProgress && current_page <= existingProgress.current_page) {
      // User went back or stayed on the same page. Do not update progress.
      return res.json({ progress: existingProgress, xp_awarded: 0, message: 'No forward progress' });
    }

    const pagesRead = existingProgress ? current_page - existingProgress.current_page : current_page;

    // Anti-abuse: reject if pages claimed too fast (max 2 pages/sec)
    // Grace: allow if only 1-3 pages or > 5 seconds elapsed (avoids flagging normal skimming)
    if (existingProgress?.last_read_at && pagesRead > 3) {
      const elapsed = (new Date() - new Date(existingProgress.last_read_at)) / 1000;
      if (pagesRead / elapsed > 2) {
        return res.json({ progress: existingProgress, xp_awarded: 0, message: 'Reading too fast' });
      }
    }

    const isFirstBook = !existingProgress;

    const completion_pct = book.total_pages > 0
      ? Math.min(current_page / book.total_pages, 1.0)
      : 0;

    const isCompleted = completion_pct >= 1.0;

    // Upsert = insert if doesn't exist, update if it does
    const { data: progress, error } = await supabaseAdmin
      .from('user_book_progress')
      .upsert({
        user_id:       req.user.id,
        book_id,
        current_page,
        completion_pct,
        status:        isCompleted ? 'completed' : 'in_progress',
        last_read_at:  new Date().toISOString(),
        completed_at:  isCompleted ? new Date().toISOString() : null,
      }, { onConflict: 'user_id,book_id' })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    // Award XP: configurable XP per page (capped daily)
    const { data: gamifyData } = await supabaseAdmin
      .from('settings')
      .select('value')
      .eq('key', 'gamification')
      .single();
    const gamify = gamifyData?.value || {};
    const pageXP = pagesRead * (gamify.xp_per_page || 5);
    const DAILY_READING_CAP = gamify.daily_xp_cap || 500;

    const today = new Date().toISOString().split('T')[0];
    const { data: todayLogs } = await supabaseAdmin
      .from('xp_transactions')
      .select('total')
      .eq('user_id', req.user.id)
      .eq('source', 'reading')
      .gte('created_at', today);

    const todayReadingXP = (todayLogs || []).reduce((sum, t) => sum + t.total, 0);
    const cappedPageXP = Math.max(0, Math.min(pageXP, DAILY_READING_CAP - todayReadingXP));

    if (cappedPageXP > 0) {
      const readingBonus = await getStreakBonus(req.user.id, cappedPageXP);
      await awardXP(req.user.id, cappedPageXP, 'reading', readingBonus);
      await checkDailyQuestCompletion(req.user.id, 'read_10_pages', pagesRead);
      await checkDailyQuestCompletion(req.user.id, 'read_30_pages', pagesRead);
      await checkBadges(req.user.id);
      await checkLevelUp(req.user.id);
    }

    // Send "first book" notification
    if (isFirstBook && !isCompleted) {
      await createNotification({
        userId: req.user.id,
        category: 'push',
        type: 'book_first',
        title: '📖 First Book Started!',
        body: 'You\'ve started reading your first book! Keep going to earn XP.',
      });
    }

    // Award bonus XP for completing a book (not capped)
    if (isCompleted && (!existingProgress || existingProgress.status !== 'completed')) {
      const bookBonus = await getStreakBonus(req.user.id, 200);
      await awardXP(req.user.id, 200, 'book_completion', bookBonus);
      await checkDailyQuestCompletion(req.user.id, 'complete_book', 1);
      await checkBadges(req.user.id);
      await checkLevelUp(req.user.id);

      // Get book title for notification
      const { data: bookData } = await supabaseAdmin
        .from('books')
        .select('title')
        .eq('id', book_id)
        .single();

      await createNotification({
        userId: req.user.id,
        category: 'push',
        type: 'book_completed',
        title: '✅ Book Completed!',
        body: `Congratulations! You finished "${bookData?.title || 'a book'}"!`,
        metadata: { book_id },
      });
    }

    // Update streak
    await updateStreak(req.user.id);

    let totalAwarded = cappedPageXP;
    if (isCompleted && (!existingProgress || existingProgress.status !== 'completed')) {
      totalAwarded += 200;
    }
    res.json({ progress, xp_awarded: totalAwarded });
  } catch (err) {
    next(err);
  }
});


// ── GET /api/progress ─────────────────────────────────────────
// Returns all books the user has started, with their progress.
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_book_progress')
      .select(`
        current_page,
        completion_pct,
        status,
        last_read_at,
        completed_at,
        books (
          id, title, author, cover_url, total_pages, difficulty_level
        )
      `)
      .eq('user_id', req.user.id)
      .order('last_read_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json({ progress: data });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/progress/:bookId ────────────────────────────────
// Removes the user's progress for a specific book.
router.delete('/:bookId', authenticate, async (req, res, next) => {
  try {
    const { bookId } = req.params;
    
    const { error } = await supabaseAdmin
      .from('user_book_progress')
      .delete()
      .eq('user_id', req.user.id)
      .eq('book_id', bookId);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ success: true, message: 'Progress removed' });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/progress/:bookId/reset ────────────────────────────
// Resets the user's progress for a specific book to 0.
router.post('/:bookId/reset', authenticate, async (req, res, next) => {
  try {
    const { bookId } = req.params;
    
    const { error } = await supabaseAdmin
      .from('user_book_progress')
      .update({
        current_page: 0,
        completion_pct: 0,
        status: 'in_progress'
      })
      .eq('user_id', req.user.id)
      .eq('book_id', bookId);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ success: true, message: 'Progress reset' });
  } catch (err) {
    next(err);
  }
});

// ── Helper: Award XP to a user ────────────────────────────────
// Uses supabaseAdmin to bypass RLS (XP is updated server-side only).
async function awardXP(userId, amount, source = 'reading', streakBonus = 0) {
  const total = amount + streakBonus;

  // Postgres RPC call — runs a server-side function to safely increment XP
  // without a race condition (two requests incrementing at the same time)
  await supabaseAdmin.rpc('increment_xp', { user_id: userId, amount: total });

  // Log transaction for audit trail
  await supabaseAdmin.from('xp_transactions').insert({
    user_id: userId,
    amount,
    source,
    streak_bonus: streakBonus,
    total
  }).maybeSingle();
}

// ── Helper: Check and notify on level up ────────────────────
async function checkLevelUp(userId) {
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('xp_points, level')
    .eq('id', userId)
    .single();

  if (!user) return;

  const calculatedLevel = Math.floor(Math.sqrt(user.xp_points / 50)) + 1;
  const dbLevel = user.level;

  // Sync level if DB is behind calculation
  if (calculatedLevel > dbLevel) {
    await supabaseAdmin
      .from('users')
      .update({ level: calculatedLevel, updated_at: new Date().toISOString() })
      .eq('id', userId);

    await createNotification({
      userId,
      category: 'push',
      type: 'level_up',
      title: `🎊 Level Up! You're now Level ${calculatedLevel}!`,
      body: `Keep reading to unlock more achievements and climb the ranks!`,
      metadata: { level: calculatedLevel, previous_level: dbLevel },
    });
  }
}

// ── Helper: Update user's daily streak ───────────────────────
async function updateStreak(userId) {
  const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"

  const { data: streak } = await supabaseAdmin
    .from('streaks')
    .select('current_streak, longest_streak, last_activity_date')
    .eq('user_id', userId)
    .single();

  if (!streak) return;

  const last = streak.last_activity_date;
  if (last === today) {
    // Already updated today — still check for level up
    await checkLevelUp(userId);
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // If last activity was yesterday → extend streak; otherwise reset to 1
  const newStreak = last === yesterdayStr ? streak.current_streak + 1 : 1;
  const newLongest = Math.max(newStreak, streak.longest_streak);

  // Streak milestone notifications
  const MILESTONES = [3, 7, 30];
  const streakMessages = {
    3: { title: '🔥 3-Day Streak!', body: 'You\'re on fire! Your XP bonus has increased to 1.2x!' },
    7: { title: '⚡ 7-Day Streak!', body: 'Unstoppable! Your XP bonus is now 1.5x!' },
    30: { title: '💪 30-Day Streak!', body: 'Dedicated learner! You\'ve earned the ultimate streak bonus!' },
  };

  if (MILESTONES.includes(newStreak) && newStreak > (streak.current_streak || 0)) {
    const msg = streakMessages[newStreak];
    await createNotification({
      userId,
      category: 'push',
      type: 'streak',
      title: msg.title,
      body: msg.body,
      metadata: { streak: newStreak },
    });
  }

  await supabaseAdmin
    .from('streaks')
    .update({
      current_streak:     newStreak,
      longest_streak:     newLongest,
      last_activity_date: today,
      updated_at:         new Date().toISOString(),
    })
    .eq('user_id', userId);
}

// ── GET /api/progress/dashboard ───────────────────────────────
// Returns data specifically needed for the user dashboard.
router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    // 1. Get recent books (up to 3)
    const { data: books, error: booksError } = await supabaseAdmin
      .from('user_book_progress')
      .select(`
        current_page,
        completion_pct,
        status,
        last_read_at,
        completed_at,
        books (
          id, title, author, cover_url, total_pages, difficulty_level
        )
      `)
      .eq('user_id', req.user.id)
      .order('last_read_at', { ascending: false })
      .limit(3);

    if (booksError) return res.status(500).json({ error: booksError.message });

    // 2. Get active learning paths
    const { data: paths, error: pathsError } = await supabaseAdmin
      .from('user_learning_paths')
      .select(`
        path_id,
        status,
        enrolled_at,
        learning_paths (
          id, title, description, cover_url
        )
      `)
      .eq('user_id', req.user.id)
      .eq('status', 'active');

    if (pathsError) return res.status(500).json({ error: pathsError.message });

    // Enrich paths with per-book progress
    for (const p of paths || []) {
      const { data: pathBooks } = await supabaseAdmin
        .from('learning_path_books')
        .select('book_id')
        .eq('path_id', p.path_id);

      const bookIds = (pathBooks || []).map(pb => pb.book_id);
      const total_count = bookIds.length;

      let completed_count = 0;
      let pctSum = 0;
      if (total_count > 0) {
        const { data: progressData } = await supabaseAdmin
          .from('user_book_progress')
          .select('book_id, status, completion_pct')
          .eq('user_id', req.user.id)
          .in('book_id', bookIds);

        const pctMap = Object.fromEntries((progressData || []).map(pr => [pr.book_id, pr.completion_pct || 0]));
        const statusMap = Object.fromEntries((progressData || []).map(pr => [pr.book_id, pr.status]));
        completed_count = bookIds.filter(id => statusMap[id] === 'completed').length;
        pctSum = bookIds.reduce((sum, id) => sum + (pctMap[id] || 0), 0);
      }

      p.total_count = total_count;
      p.completed_count = completed_count;
      p.overall_progress = total_count > 0 ? Math.round((pctSum / total_count) * 10000) / 100 : 0;
    }

    // 3. Get streak info
    const { data: streak } = await supabaseAdmin
      .from('streaks')
      .select('current_streak, longest_streak, last_activity_date')
      .eq('user_id', req.user.id)
      .single();

    // 4. Get recent notes
    const { data: notes, error: notesError } = await supabaseAdmin
      .from('notes')
      .select('id, content, book_title, chapter_title, updated_at, created_at')
      .eq('user_id', req.user.id)
      .order('updated_at', { ascending: false })
      .limit(3);

    if (notesError) return res.status(500).json({ error: notesError.message });

    res.json({
      books,
      paths,
      streak: streak ? {
        current: streak.current_streak || 0,
        longest: streak.longest_streak || 0,
        lastActivity: streak.last_activity_date
      } : { current: 0, longest: 0, lastActivity: null },
      notes
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
