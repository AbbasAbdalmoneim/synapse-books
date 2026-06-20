const { supabaseAdmin } = require('./supabase');
const { createNotification } = require('./notifications');

// Cache badge definitions in memory (refreshed per process, fine for this scale)
let badgeCache = null;

async function getAllBadges() {
  if (badgeCache) return badgeCache;

  const { data } = await supabaseAdmin
    .from('badges')
    .select('*')
    .order('id');

  badgeCache = data || [];
  return badgeCache;
}

function evaluateCondition(condition, stats) {
  const { type, op, value } = condition;
  const actual = stats[type];
  if (actual === undefined) return false;

  switch (op) {
    case '>=': return actual >= value;
    case '>':  return actual > value;
    case '==': return actual === value;
    default:   return false;
  }
}

async function getUserBadgeStats(userId) {
  const [
    { data: user },
    { data: streak },
    { count: booksCompleted },
    { count: booksStarted },
    { count: quizzesPassed },
    { count: perfectQuizzes },
    { count: notesCount },
    { count: ratingsCount },
    { count: questsCompleted }
  ] = await Promise.all([
    supabaseAdmin.from('users').select('xp_points, level').eq('id', userId).maybeSingle(),
    supabaseAdmin.from('streaks').select('current_streak').eq('user_id', userId).maybeSingle(),
    supabaseAdmin.from('user_book_progress').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'completed'),
    supabaseAdmin.from('user_book_progress').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabaseAdmin.from('quiz_attempts').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('score', 60),
    supabaseAdmin.from('quiz_attempts').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('score', 100),
    supabaseAdmin.from('notes').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabaseAdmin.from('book_ratings').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabaseAdmin.from('daily_quests').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('completed', true),
  ]);

  return {
    xp_total: user?.xp_points || 0,
    level: user?.level || 1,
    streak: streak?.current_streak || 0,
    books_completed: booksCompleted || 0,
    books_started: booksStarted || 0,
    quizzes_passed: quizzesPassed || 0,
    perfect_quizzes: perfectQuizzes || 0,
    notes_taken: notesCount || 0,
    books_rated: ratingsCount || 0,
    quests_completed: questsCompleted || 0,
  };
}

async function checkBadges(userId) {
  const [badges, stats] = await Promise.all([
    getAllBadges(),
    getUserBadgeStats(userId),
  ]);

  const { data: existing } = await supabaseAdmin
    .from('user_badges')
    .select('badge_id')
    .eq('user_id', userId);

  const owned = new Set((existing || []).map(b => b.badge_id));
  const earned = [];

  for (const badge of badges) {
    if (owned.has(badge.id)) continue;

    const condition = typeof badge.condition === 'string'
      ? JSON.parse(badge.condition)
      : badge.condition;

    if (evaluateCondition(condition, stats)) {
      await supabaseAdmin.from('user_badges').insert({
        user_id: userId,
        badge_id: badge.id
      });
      earned.push(badge);
      await createNotification({
        userId,
        category: 'push',
        type: 'achievement',
        title: `🏆 New Badge: ${badge.name}`,
        body: badge.description,
        metadata: { badge_id: badge.id, icon: badge.icon },
      });
    }
  }

  return earned;
}

module.exports = { checkBadges, getAllBadges, getUserBadgeStats };