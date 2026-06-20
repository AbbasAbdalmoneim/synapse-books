const { supabaseAdmin } = require('./supabase');
const { createNotification } = require('./notifications');

// Returns streak XP bonus for a given base amount.
// 3-6 day streak: +20%. 7+ day streak: +50%.
async function getStreakBonus(userId, baseAmount) {
  if (baseAmount <= 0) return 0;

  const { data: streak } = await supabaseAdmin
    .from('streaks')
    .select('current_streak')
    .eq('user_id', userId)
    .maybeSingle();

  const days = streak?.current_streak || 0;
  if (days < 3) return 0;

  const { data: gamifyData } = await supabaseAdmin
    .from('settings')
    .select('value')
    .eq('key', 'gamification')
    .single();
  const gamify = gamifyData?.value || {};

  if (days >= 7) return Math.floor(baseAmount * ((gamify.streak_bonus_7day || 1.5) - 1));
  return Math.floor(baseAmount * ((gamify.streak_bonus_3day || 1.2) - 1));
}

// Called after a tracked action (reading pages, completing quiz).
// Increments daily tracker, then auto-completes quest if threshold met.
async function checkDailyQuestCompletion(userId, actionToTrack, incrementBy) {
  const today = new Date().toISOString().split('T')[0];

  // Read current count
  const { data: existing } = await supabaseAdmin
    .from('daily_tracker')
    .select('count')
    .eq('user_id', userId)
    .eq('date', today)
    .eq('action', actionToTrack)
    .maybeSingle();

  const newCount = (existing?.count || 0) + incrementBy;

  // Upsert with incremented total
  await supabaseAdmin
    .from('daily_tracker')
    .upsert({
      user_id: userId,
      date: today,
      action: actionToTrack,
      count: newCount,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,date,action' });

  // Check if user has active quest matching this action
  const { data: questRow } = await supabaseAdmin
    .from('daily_quests')
    .select('id, quest_definitions!inner(*)')
    .eq('user_id', userId)
    .eq('date', today)
    .eq('completed', false)
    .maybeSingle();

  if (!questRow) return;

  const def = questRow.quest_definitions;
  if (newCount < def.target) return;

  // Threshold met — auto-complete and award XP
  const { error: rpcError } = await supabaseAdmin.rpc('increment_xp', {
    user_id: userId,
    amount: def.reward
  });
  if (rpcError) throw rpcError;

  await supabaseAdmin.from('xp_transactions').insert({
    user_id: userId,
    amount: def.reward,
    source: 'daily_quest',
    streak_bonus: 0,
    total: def.reward
  }).maybeSingle();

  await supabaseAdmin
    .from('daily_quests')
    .update({ completed: true, claimed: true })
    .eq('id', questRow.id);

  await createNotification({
    userId,
    category: 'push',
    type: 'quest_completed',
    title: '✅ Daily Quest Complete!',
    body: `You completed "${def.description}" and earned ${def.reward} XP!`,
    metadata: { quest_id: questRow.id, action: def.action, reward: def.reward },
  });
}

module.exports = { checkDailyQuestCompletion, getStreakBonus };