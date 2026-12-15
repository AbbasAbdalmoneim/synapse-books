const { supabase, supabaseAdmin } = require('../lib/supabase');
const { createCache } = require('../lib/cache');

// Verifying a token means a network call to Supabase Auth plus a DB query
// (blocked + role). The result is cached per token for 60 seconds, so a page
// that fires 5 API calls verifies the user once instead of 5 times.
const AUTH_CACHE_TTL_MS = 60 * 1000;
const authCache = createCache({ max: 1000, ttlMs: AUTH_CACHE_TTL_MS });

/**
 * Verifies a JWT and loads the user's `blocked` flag and `role` in ONE query.
 * Returns { user, blocked, role } or null if the token is invalid.
 */
async function verifyToken(token) {
  const cached = authCache.get(token);
  if (cached) return cached;

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;

  const { data: row } = await supabaseAdmin
    .from('users')
    .select('blocked, role')
    .eq('id', data.user.id)
    .single();

  const result = { user: data.user, blocked: row?.blocked === true, role: row?.role || 'user' };
  authCache.set(token, result);
  return result;
}

/** Remove cached auth for a token (e.g. on logout). */
function forgetToken(token) {
  authCache.delete(token);
}

/** Drop all cached auth (e.g. after an admin blocks a user or changes a role). */
function clearAuthCache() {
  authCache.clear();
}

function readBearer(req) {
  const header = req.headers.authorization;
  return header && header.startsWith('Bearer ') ? header.split(' ')[1] : null;
}

async function isUserBlocked(userId) {
  try {
    const { data } = await supabaseAdmin.from('users').select('blocked').eq('id', userId).single();
    return data?.blocked === true;
  } catch {
    return false;
  }
}

// Runs BEFORE any protected route handler.
// Reads "Authorization: Bearer <token>", verifies it and attaches:
//   req.user      → the Supabase user
//   req.userRole  → 'admin' | 'user'  (used by requireAdmin)
//
// Usage:  router.get('/protected', authenticate, (req, res) => { ... })
async function authenticate(req, res, next) {
  try {
    const token = readBearer(req);
    if (!token) return res.status(401).json({ error: 'Missing or invalid Authorization header.' });

    const auth = await verifyToken(token);
    if (!auth) return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
    if (auth.blocked) return res.status(403).json({ error: 'Your account has been blocked. Contact an administrator.' });

    req.user = auth.user;
    req.userRole = auth.role;
    next();
  } catch (err) {
    next(err);
  }
}

// Like authenticate, but does NOT return 401 if no token is present.
// If a valid token is provided, req.user is set; otherwise req.user stays undefined.
async function optionalAuth(req, res, next) {
  try {
    const token = readBearer(req);
    if (token) {
      const auth = await verifyToken(token);
      if (auth && !auth.blocked) {
        req.user = auth.user;
        req.userRole = auth.role;
      }
    }
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticate, optionalAuth, isUserBlocked, forgetToken, clearAuthCache };
