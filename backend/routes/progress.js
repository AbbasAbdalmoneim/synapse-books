const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');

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
    const { data: book, error: bookError } = await supabase
      .from('books')
      .select('total_pages')
      .eq('id', book_id)
      .single();

    if (bookError) return res.status(404).json({ error: 'Book not found.' });

    const completion_pct = book.total_pages > 0
      ? Math.min(current_page / book.total_pages, 1.0)
      : 0;

    const isCompleted = completion_pct >= 1.0;

    // Upsert = insert if doesn't exist, update if it does
    const { data: progress, error } = await supabase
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

    // Award XP: 5 XP per page read (adjust as you like)
    await awardXP(req.user.id, 5);

    // Award bonus XP for completing a book
    if (isCompleted) {
      await awardXP(req.user.id, 200);
    }

    // Update streak
    await updateStreak(req.user.id);

    res.json({ progress, xp_awarded: isCompleted ? 205 : 5 });
  } catch (err) {
    next(err);
  }
});


// ── GET /api/progress ─────────────────────────────────────────
// Returns all books the user has started, with their progress.
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabase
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


// ── Helper: Award XP to a user ────────────────────────────────
// Uses supabaseAdmin to bypass RLS (XP is updated server-side only).
async function awardXP(userId, amount) {
  // Postgres RPC call — runs a server-side function to safely increment XP
  // without a race condition (two requests incrementing at the same time)
  await supabaseAdmin.rpc('increment_xp', { user_id: userId, amount });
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
  if (last === today) return; // already updated today, skip

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  // If last activity was yesterday → extend streak; otherwise reset to 1
  const newStreak = last === yesterdayStr ? streak.current_streak + 1 : 1;
  const newLongest = Math.max(newStreak, streak.longest_streak);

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

module.exports = router;
