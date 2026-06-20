const { supabaseAdmin } = require('./supabase');

// Map notification categories to user preference keys
const CATEGORY_PREF_KEY = {
  push: 'push',
  progress: 'progress',
  community: 'community',
};

async function isCategoryEnabled(userId, category) {
  const prefKey = CATEGORY_PREF_KEY[category];
  if (!prefKey) return true; // unknown categories always send

  const { data: profile } = await supabaseAdmin
    .from('user_profiles')
    .select('preferences')
    .eq('user_id', userId)
    .single();

  const prefs = profile?.preferences?.notifications || {};
  return prefs[prefKey] !== false;
}

async function createNotification({ userId, type, title, body, metadata = {}, category = 'push', skipPrefCheck = false }) {
  if (!skipPrefCheck) {
    const enabled = await isCategoryEnabled(userId, category);
    if (!enabled) return null;
  }

  const { data, error } = await supabaseAdmin
    .from('notifications')
    .insert({
      user_id: userId,
      type,
      title,
      body,
      metadata,
    })
    .select('id')
    .single();

  if (error) {
    console.error('Failed to create notification:', error);
    return null;
  }

  return data;
}

async function getUsersWithCategoryEnabled(userIds, category) {
  const prefKey = CATEGORY_PREF_KEY[category];
  if (!prefKey) return userIds;

  const { data: profiles } = await supabaseAdmin
    .from('user_profiles')
    .select('user_id, preferences')
    .in('user_id', userIds);

  const enabled = new Set(
    (profiles || [])
      .filter(p => (p.preferences?.notifications?.[prefKey] ?? true) !== false)
      .map(p => p.user_id)
  );

  return userIds.filter(id => enabled.has(id));
}

async function getNotifications(userId, { unreadOnly = false, limit = 50, offset = 0 } = {}) {
  let query = supabaseAdmin
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

async function getUnreadCount(userId) {
  const { count, error } = await supabaseAdmin
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) throw error;
  return count || 0;
}

async function markAsRead(notificationId, userId) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true, is_seen: true })
    .eq('id', notificationId)
    .eq('user_id', userId);

  if (error) throw error;
}

async function markAllAsRead(userId) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .update({ is_read: true, is_seen: true })
    .eq('user_id', userId)
    .eq('is_read', false);

  if (error) throw error;
}

async function markAllAsSeen(userId) {
  const { error } = await supabaseAdmin
    .from('notifications')
    .update({ is_seen: true })
    .eq('user_id', userId)
    .eq('is_seen', false);

  if (error) throw error;
}

module.exports = {
  createNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  markAllAsSeen,
  getUsersWithCategoryEnabled,
};
