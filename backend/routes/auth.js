const express = require('express');
const { supabase } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

// ── POST /api/auth/signup ─────────────────────────────────────
// Creates a new user account.
// Body: { email, password, display_name }
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, display_name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // 1. Create the auth account in Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name }, // stored in auth.users metadata
      },
    });

    if (error) return res.status(400).json({ error: error.message });

    // Note: the DB trigger we wrote in the SQL schema automatically
    // creates rows in public.users, user_profiles, and streaks.

    res.status(201).json({
      message: 'Account created!',
      session: data.session,
      user: data.user,
    });
  } catch (err) {
    next(err);
  }
});


// ── POST /api/auth/login ──────────────────────────────────────
// Logs in with email + password. Returns a JWT session token.
// Body: { email, password }
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) return res.status(401).json({ error: error.message });

    // The frontend should store data.session.access_token
    // and send it as: Authorization: Bearer <token> on future requests
    res.json({
      message: 'Logged in successfully.',
      session: data.session,
      user: data.user,
    });
  } catch (err) {
    next(err);
  }
});


// ── POST /api/auth/logout ─────────────────────────────────────
// Invalidates the current session. Requires a valid token.
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    await supabase.auth.signOut();
    res.json({ message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
});


// ── GET /api/auth/me ──────────────────────────────────────────
// Returns the currently logged-in user's profile.
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        id,
        email,
        display_name,
        avatar_url,
        xp_points,
        level,
        role,
        user_profiles (
          interests,
          reading_level,
          native_language,
          preferences
        ),
        streaks (
          current_streak,
          longest_streak,
          last_activity_date
        )
      `)
      .eq('id', req.user.id)
      .single();

    if (error) return res.status(404).json({ error: 'User not found.' });

    res.json(data);
  } catch (err) {
    next(err);
  }
});


module.exports = router;
