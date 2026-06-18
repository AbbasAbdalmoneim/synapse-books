const { supabaseAdmin } = require('../lib/supabase');

const WHITELISTED_PATHS = [
  '/api/health',
  '/api/settings/public',
  '/uploads',
];

async function maintenanceMode(req, res, next) {
  try {
    if (WHITELISTED_PATHS.some(p => req.path.startsWith(p))) return next();

    const { data } = await supabaseAdmin
      .from('settings')
      .select('value')
      .eq('key', 'general')
      .single();

    if (!data?.value?.maintenance_mode) return next();

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(503).json({ error: 'Service is under maintenance. Please try again later.' });
    }

    const token = authHeader.split(' ')[1];
    const { data: userData, error } = await supabase.auth.getUser(token);
    if (error || !userData?.user) {
      return res.status(503).json({ error: 'Service is under maintenance. Please try again later.' });
    }

    const { data: roleData } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', userData.user.id)
      .single();

    if (roleData?.role === 'admin') return next();

    return res.status(503).json({ error: 'Service is under maintenance. Please try again later.' });
  } catch {
    return next();
  }
}

module.exports = { maintenanceMode };
