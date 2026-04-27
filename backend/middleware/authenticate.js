const { supabase } = require('../lib/supabase');

// This middleware runs BEFORE any protected route handler.
// It reads the JWT token from the Authorization header,
// asks Supabase to verify it, and attaches the user to req.user.
//
// Usage: add `authenticate` as the second argument to any route:
//   router.get('/protected', authenticate, (req, res) => { ... })

async function authenticate(req, res, next) {
  // The frontend must send: Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  const token = authHeader.split(' ')[1];

  // Supabase verifies the token and returns the user if valid
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return res.status(401).json({ error: 'Invalid or expired token. Please log in again.' });
  }

  // Attach the verified user to the request so route handlers can use it
  req.user = data.user;

  next(); // Continue to the route handler
}

module.exports = { authenticate };
