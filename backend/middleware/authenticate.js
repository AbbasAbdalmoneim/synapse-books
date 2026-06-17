const { supabase } = require('../lib/supabase');

// This middleware runs BEFORE any protected route handler.
// It reads the JWT token from the Authorization header,
// asks Supabase to verify it, and attaches the user to req.user.
//
// Usage: add `authenticate` as the second argument to any route:
//   router.get('/protected', authenticate, (req, res) => { ... })

async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  const token = authHeader.split(' ')[1];

  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }

  req.user = data.user;

  next();
}

// Like authenticate, but does NOT return 401 if no token is present.
// If a valid token is provided, req.user is set; otherwise req.user stays undefined.
// Use this on read-only routes that optionally show user-specific data.
async function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];

  const { data, error } = await supabase.auth.getUser(token);

  if (!error && data?.user) {
    req.user = data.user;
  }

  next();
}

module.exports = { authenticate, optionalAuth };
