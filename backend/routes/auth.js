const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

// ── POST /api/auth/signup ─────────────────────────────────────
// Creates a new user account.
// Body: { email, password, full_name }
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, full_name, username } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, username, and password are required.' });
    }

    // 1. Create the auth account in Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name, username }, // stored in auth.users metadata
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
    const { data, error } = await supabaseAdmin
      .from('users')
      .select(`
        id,
        email,
        full_name,
        username,
        phone,
        bio,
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

    // Fix relative avatar URLs (backwards compat with old relative paths)
    if (data.avatar_url && data.avatar_url.startsWith('/')) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      data.avatar_url = `${baseUrl}${data.avatar_url}`;
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/auth/profile ─────────────────────────────────────
// Updates the logged-in user's profile information.
// Body: { interests, reading_level, preferences, full_name, bio }
router.put('/profile', authenticate, async (req, res, next) => {
  try {
    const { interests, reading_level, preferences, full_name, username, phone, bio, avatar_url } = req.body;
    
    // Update user_profiles
    const profileUpdates = {};
    if (interests !== undefined) profileUpdates.interests = interests;
    if (reading_level !== undefined) profileUpdates.reading_level = reading_level;
    if (preferences !== undefined) profileUpdates.preferences = preferences;

    if (Object.keys(profileUpdates).length > 0) {
      const { error: profileError } = await supabaseAdmin
        .from('user_profiles')
        .update(profileUpdates)
        .eq('user_id', req.user.id);
      
      if (profileError) return res.status(400).json({ error: profileError.message });
    }

    // Update users table
    const userUpdates = {};
    if (full_name !== undefined) userUpdates.full_name = full_name;
    if (username !== undefined) userUpdates.username = username || req.user.user_metadata?.username; // don't set to empty string
    if (phone !== undefined) userUpdates.phone = phone === '' ? null : phone;
    if (bio !== undefined) userUpdates.bio = bio;
    if (avatar_url !== undefined) userUpdates.avatar_url = avatar_url;

    if (Object.keys(userUpdates).length > 0) {
      const { error: userError } = await supabaseAdmin
        .from('users')
        .update(userUpdates)
        .eq('id', req.user.id);

      if (userError) return res.status(400).json({ error: userError.message });
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/auth/change-password ─────────────────────────────
// Changes the logged-in user's password.
// Body: { current_password, new_password }
router.put('/change-password', authenticate, async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Current and new password are required.' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    const { error } = await supabase.auth.updateUser({ password: new_password });

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/avatar ────────────────────────────────────
// Uploads an avatar image for the logged-in user.
// Expects multipart/form-data with a field named "avatar".
const fs = require('fs');
const path = require('path');

router.post('/avatar', authenticate, async (req, res, next) => {
  try {
    if (!req.files || !req.files.avatar) {
      return res.status(400).json({ error: 'No avatar file provided.' });
    }

    const avatar = req.files.avatar;
    const ext = path.extname(avatar.name) || '.jpg';
    const filename = `avatar_${req.user.id}${ext}`;
    const uploadDir = path.join(__dirname, '..', 'uploads', 'avatars');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, filename);
    await avatar.mv(filePath);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const avatarUrl = `${baseUrl}/uploads/avatars/${filename}`;

    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({ avatar_url: avatarUrl })
      .eq('id', req.user.id);

    if (updateError) return res.status(400).json({ error: updateError.message });

    res.json({ message: 'Avatar updated successfully', avatar_url: avatarUrl });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
