const { supabaseAdmin } = require('../lib/supabase');

// This middleware must be used AFTER the `authenticate` middleware.
// It checks whether the authenticated user has the 'admin' role
// in the public.users table.

async function requireAdmin(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', req.user.id)
      .single();

    if (error || !data || data.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    req.userRole = 'admin';
    next();
  } catch (err) {
    console.error('requireAdmin error:', err);
    return res.status(500).json({ error: 'Authorization check failed.' });
  }
}

module.exports = { requireAdmin };
