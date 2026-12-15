const { supabase, supabaseAdmin } = require('../lib/supabase');
const { createCache } = require('../lib/cache');

const WHITELISTED_PATHS = ['/api/health', '/api/settings/public', '/uploads'];
const BLOCKED = { error: 'Service is under maintenance. Please try again later.' };

// The maintenance flag is read from the DB at most once every 30 seconds,
// instead of on EVERY request (that was an extra Supabase round-trip per request).
const settingsCache = createCache({ max: 1, ttlMs: 30 * 1000 });

async function isMaintenanceOn() {
  const cached = settingsCache.get('general');
  if (cached !== undefined) return cached;

  const { data } = await supabaseAdmin.from('settings').select('value').eq('key', 'general').single();
  const on = Boolean(data?.value?.maintenance_mode);
  settingsCache.set('general', on);
  return on;
}

/** Call after changing the settings so the new value applies immediately. */
function clearMaintenanceCache() {
  settingsCache.clear();
}

async function maintenanceMode(req, res, next) {
  try {
    if (WHITELISTED_PATHS.some((p) => req.path.startsWith(p))) return next();
    if (!(await isMaintenanceOn())) return next();

    // Maintenance is ON → only admins may continue
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(503).json(BLOCKED);

    const token = authHeader.split(' ')[1];
    const { data: userData, error } = await supabase.auth.getUser(token);
    if (error || !userData?.user) return res.status(503).json(BLOCKED);

    const { data: roleData } = await supabaseAdmin.from('users').select('role').eq('id', userData.user.id).single();
    if (roleData?.role === 'admin') return next();

    return res.status(503).json(BLOCKED);
  } catch (err) {
    // If the settings can't be read, don't take the whole site down
    console.error('maintenanceMode error:', err.message);
    return next();
  }
}

module.exports = { maintenanceMode, clearMaintenanceCache };
