const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../lib/supabase');

// Helper: week label from date
function weekLabel(dateStr) {
  const d = new Date(dateStr);
  const start = new Date(d);
  start.setDate(d.getDate() - d.getDay());
  return start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// GET /api/admin/analytics/user-growth
// Cumulative registrations per week, last 12 weeks
router.get('/user-growth', async (req, res) => {
  try {
    const twelveWeeksAgo = new Date();
    twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84);

    const { data } = await supabaseAdmin
      .from('users')
      .select('created_at')
      .gte('created_at', twelveWeeksAgo.toISOString())
      .order('created_at', { ascending: true });

    const weekMap = {};
    (data || []).forEach(u => {
      const label = weekLabel(u.created_at);
      weekMap[label] = (weekMap[label] || 0) + 1;
    });

    const labels = Object.keys(weekMap);
    const perWeek = Object.values(weekMap);
    let cum = 0;
    const cumulative = perWeek.map(v => { cum += v; return cum; });

    res.json({ labels, datasets: [
      { label: 'New Users', data: perWeek },
      { label: 'Cumulative', data: cumulative }
    ]});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/analytics/reading-activity
// Total pages read per day, last 30 days
router.get('/reading-activity', async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const start = thirtyDaysAgo.toISOString().split('T')[0];

    const { data } = await supabaseAdmin
      .from('user_daily_activity')
      .select('activity_date')
      .gte('activity_date', start);

    const dayMap = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date(thirtyDaysAgo);
      d.setDate(d.getDate() + i + 1);
      dayMap[d.toISOString().split('T')[0]] = 0;
    }
    (data || []).forEach(a => {
      if (dayMap[a.activity_date] !== undefined) dayMap[a.activity_date]++;
    });

    const labels = Object.keys(dayMap).map(d => {
      const dt = new Date(d);
      return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    res.json({ labels, datasets: [
      { label: 'Daily Active Users', data: Object.values(dayMap) }
    ]});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/analytics/quiz-distribution
// Score buckets by difficulty
router.get('/quiz-distribution', async (req, res) => {
  try {
    const { data } = await supabaseAdmin
      .from('quiz_attempts')
      .select('score, max_score, quizzes!inner(difficulty)')
      .not('score', 'is', null);

    const buckets = { Easy: [0,0,0,0,0], Medium: [0,0,0,0,0], Hard: [0,0,0,0,0] };
    const labels = ['0-20%', '21-40%', '41-60%', '61-80%', '81-100%'];

    (data || []).forEach(a => {
      const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : 0;
      const idx = pct <= 20 ? 0 : pct <= 40 ? 1 : pct <= 60 ? 2 : pct <= 80 ? 3 : 4;
      const diff = a.quizzes?.difficulty || 'Medium';
      const key = diff.charAt(0).toUpperCase() + diff.slice(1);
      if (buckets[key]) buckets[key][idx]++;
    });

    res.json({ labels, datasets: [
      { label: 'Easy', data: buckets.Easy },
      { label: 'Medium', data: buckets.Medium },
      { label: 'Hard', data: buckets.Hard }
    ]});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/analytics/funnel
// User progression through key actions
router.get('/funnel', async (req, res) => {
  try {
    const [registered, started, halfWay, completed, quizzed, rated] = await Promise.all([
      supabaseAdmin.from('users').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('user_book_progress').select('user_id', { count: 'exact', head: true }),
      supabaseAdmin.from('user_book_progress').select('user_id', { count: 'exact', head: true }).gte('completion_pct', 50),
      supabaseAdmin.from('user_book_progress').select('user_id', { count: 'exact', head: true }).eq('status', 'completed'),
      supabaseAdmin.from('quiz_attempts').select('user_id', { count: 'exact', head: true }),
      supabaseAdmin.from('book_ratings').select('user_id', { count: 'exact', head: true })
    ]);

    const data = [
      registered.count || 0,
      started.count || 0,
      halfWay.count || 0,
      completed.count || 0,
      quizzed.count || 0,
      rated.count || 0
    ];

    res.json({
      labels: ['Registered', 'Started a Book', 'Read ≥50%', 'Completed', 'Took a Quiz', 'Rated a Book'],
      datasets: [{ label: 'Users', data }]
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/analytics/level-distribution
// User count per level
router.get('/level-distribution', async (req, res) => {
  try {
    const { data } = await supabaseAdmin
      .from('users')
      .select('level');

    const levelMap = {};
    (data || []).forEach(u => {
      const lvl = u.level || 1;
      levelMap[lvl] = (levelMap[lvl] || 0) + 1;
    });

    const labels = [];
    const values = [];
    for (let l = 1; l <= 20; l++) {
      labels.push(`Level ${l}`);
      values.push(levelMap[l] || 0);
    }

    res.json({ labels, datasets: [{ label: 'Users', data: values }] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/analytics/summary
// Aggregate metrics for top cards
router.get('/summary', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [
      usersReq,
      visitsReq,
      quizUsersReq,
      quizAvgReq,
      quizzesReq,
      notesReq,
      bookStartersReq
    ] = await Promise.all([
      supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('user_daily_activity')
        .select('*', { count: 'exact', head: true })
        .eq('activity_date', today),
      supabaseAdmin.from('quiz_attempts').select('user_id'),
      supabaseAdmin.from('quiz_attempts').select('score, max_score'),
      supabaseAdmin.from('quiz_attempts').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('notes').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('user_book_progress').select('user_id')
    ]);

    const totalUsers = usersReq.count || 0;
    const dailyActive = visitsReq.count || 0;

    const quizUserSet = new Set((quizUsersReq.data || []).map(r => r.user_id));
    const quizCompletionRate = totalUsers > 0 ? Math.round((quizUserSet.size / totalUsers) * 100) : 0;

    let totalScorePct = 0;
    let scoreCount = 0;
    (quizAvgReq.data || []).forEach(a => {
      if (a.max_score > 0) {
        totalScorePct += (a.score / a.max_score) * 100;
        scoreCount++;
      }
    });
    const avgQuizScore = scoreCount > 0 ? Math.round(totalScorePct / scoreCount) : 0;

    const totalQuizzes = quizzesReq.count || 0;
    const totalNotes = notesReq.count || 0;

    const bookStarterSet = new Set((bookStartersReq.data || []).map(r => r.user_id));
    const bookEngagementRate = totalUsers > 0 ? Math.round((bookStarterSet.size / totalUsers) * 100) : 0;

    res.json({
      totalUsers,
      dailyActive,
      quizCompletionRate,
      avgQuizScore,
      totalQuizzes,
      totalNotes,
      bookEngagementRate
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/analytics/insights
// Top books, quiz pass rate, active users, category breakdown
router.get('/insights', async (req, res) => {
  try {
    const [topBooksRaw, quizData, activeUsersRaw, allGenres] = await Promise.all([
      // Top 10 most read books
      supabaseAdmin
        .from('user_book_progress')
        .select('book_id, books!inner(title, author), completion_pct')
        .neq('status', 'not_started'),
      // Quiz pass rate by difficulty
      supabaseAdmin
        .from('quiz_attempts')
        .select('score, max_score, quizzes!inner(difficulty)')
        .not('score', 'is', null),
      // Active users
      supabaseAdmin
        .from('user_book_progress')
        .select('user_id, users!inner(email, full_name, avatar_url)')
        .neq('status', 'not_started'),
      // Book categories (genres is text[])
      supabaseAdmin.from('books').select('genres')
    ]);

    // Top 10 Books
    const bookProgressMap = {};
    (topBooksRaw.data || []).forEach(p => {
      const bid = p.book_id;
      if (!bookProgressMap[bid]) {
        bookProgressMap[bid] = { book_id: bid, title: p.books?.title || 'Unknown', author: p.books?.author || 'Unknown', readers: 0, totalPct: 0 };
      }
      bookProgressMap[bid].readers++;
      bookProgressMap[bid].totalPct += p.completion_pct || 0;
    });
    const topBooks = Object.values(bookProgressMap)
      .sort((a, b) => b.readers - a.readers)
      .slice(0, 10)
      .map(b => ({ ...b, avgCompletion: Math.round(b.totalPct / b.readers) }));

    // Quiz Pass Rate
    const diffBuckets = { beginner: { total: 0, passed: 0 }, intermediate: { total: 0, passed: 0 }, advanced: { total: 0, passed: 0 } };
    (quizData.data || []).forEach(a => {
      const diff = (a.quizzes?.difficulty || 'beginner').toLowerCase();
      const key = diff === 'beginner' ? 'beginner' : diff === 'intermediate' ? 'intermediate' : 'advanced';
      if (diffBuckets[key]) {
        diffBuckets[key].total++;
        if (a.max_score > 0 && (a.score / a.max_score) >= 0.6) diffBuckets[key].passed++;
      }
    });
    const quizPassRate = Object.entries(diffBuckets).map(([diff, v]) => ({
      difficulty: diff.charAt(0).toUpperCase() + diff.slice(1),
      total: v.total,
      passed: v.passed,
      passRate: v.total > 0 ? Math.round((v.passed / v.total) * 100) : 0
    }));

    // Active Users
    const userEngMap = {};
    (activeUsersRaw.data || []).forEach(p => {
      const uid = p.user_id;
      if (!userEngMap[uid]) {
        userEngMap[uid] = {
          user_id: uid,
          name: p.users?.full_name || p.users?.email?.split('@')[0] || 'Unknown',
          email: p.users?.email || '',
          avatar: p.users?.avatar_url || '',
          booksRead: 0
        };
      }
      userEngMap[uid].booksRead++;
    });
    const activeUsers = Object.values(userEngMap).sort((a, b) => b.booksRead - a.booksRead).slice(0, 10);

    // Category Breakdown
    const catCount = {};
    (allGenres.data || []).forEach(b => {
      (b.genres || []).forEach(g => {
        const genre = g.trim();
        if (genre) catCount[genre] = (catCount[genre] || 0) + 1;
      });
    });
    const categoryBreakdown = Object.entries(catCount)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);

    res.json({ topBooks, quizPassRate, activeUsers, categoryBreakdown });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
