const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate, isUserBlocked, forgetToken } = require('../middleware/authenticate');
const { createNotification } = require('../lib/notifications');

const router = express.Router();

// ── POST /api/auth/signup ─────────────────────────────────────
// Creates a new user account.
// Body: { email, password, full_name, username, avatar_url }
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, full_name, username, avatar_url } = req.body;

    if (!email || !password || !username) {
      return res.status(400).json({ error: 'Email, username, and password are required.' });
    }

    // Check if registration is allowed
    const { data: settings } = await supabaseAdmin
      .from('settings')
      .select('key, value');

    let registrationOpen = true;
    let signupOpen = true;
    let blockedDomains = [];
    if (settings) {
      settings.forEach(s => {
        if (s.key === 'general') registrationOpen = s.value.registration_open !== false;
        if (s.key === 'security') {
          signupOpen = s.value.signup_open !== false;
          blockedDomains = s.value.blocked_email_domains || [];
        }
      });
    }
    if (!registrationOpen || !signupOpen) {
      return res.status(403).json({ error: 'Registration is currently closed.' });
    }

    const emailDomain = email.split('@')[1]?.toLowerCase();
    if (emailDomain && blockedDomains.some(d => d.trim().toLowerCase() === emailDomain)) {
      return res.status(403).json({ error: 'Registration from this email domain is not allowed.' });
    }

    // 1. Create the auth account in Supabase
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name, username, avatar_url }, // stored in auth.users metadata
      },
    });

    if (error) return res.status(400).json({ error: error.message });

    // Note: the DB trigger we wrote in the SQL schema automatically
    // creates rows in public.users, user_profiles, and streaks.

    // Send welcome notification
    if (data?.user?.id) {
      await createNotification({
        userId: data.user.id,
        category: 'push',
        type: 'welcome',
        title: '🎉 Welcome to Synapse!',
        body: 'Welcome aboard! Read your first book to start earning XP and building your learning streak.',
      });
    }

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

    const blocked = await isUserBlocked(data.user.id);
    if (blocked) {
      await supabase.auth.signOut();
      return res.status(403).json({ error: 'Your account has been blocked. Contact an administrator.' });
    }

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
    // Revoke THIS user's session. (The old code called signOut() on the shared
    // server client, which has no session, so it did nothing.)
    const token = req.headers.authorization.split(' ')[1];
    forgetToken(token);
    await supabaseAdmin.auth.admin.signOut(token);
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
        created_at,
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
// Body: { interests, reading_level, preferences, full_name, bio, avatar_url }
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

    // Verify current password by attempting to sign in
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: req.user.email,
      password: current_password,
    });

    if (signInError) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    // Update password via admin API (bypasses session requirement)
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      req.user.id,
      { password: new_password }
    );

    if (updateError) return res.status(400).json({ error: updateError.message });

    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/auth/forgot-password ─────────────────────────────
// Sends a password reset email to the user.
// Body: { email }
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${frontendUrl}/?page=ResetPassword`,
    });

    if (error) {
      console.error('Supabase resetPasswordForEmail error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Check your email for the password reset link.' });
  } catch (err) {
    console.error('Forgot-password catch error:', err);
    res.status(500).json({ error: 'Failed to send reset email. Please try again later.' });
  }
});

// ── POST /api/auth/reset-password-confirm ──────────────────────
// Sets a new password using a recovery access token.
// Body: { access_token, refresh_token, password }
router.post('/reset-password-confirm', async (req, res, next) => {
  try {
    const { access_token, refresh_token, password } = req.body;

    if (!access_token || !password) {
      return res.status(400).json({ error: 'Access token and new password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Create a temporary client and set the recovery session
    const { createClient } = require('@supabase/supabase-js');
    const tempClient = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        auth: { autoRefreshToken: false, persistSession: false },
      }
    );

    const { error: sessionError } = await tempClient.auth.setSession({
      access_token,
      refresh_token: refresh_token || '',
    });
    if (sessionError) return res.status(400).json({ error: sessionError.message });

    const { error } = await tempClient.auth.updateUser({ password });

    if (error) return res.status(400).json({ error: error.message });

    res.json({ message: 'Password has been reset successfully. You can now log in with your new password.' });
  } catch (err) {
    console.error('reset-password-confirm error:', err);
    res.status(500).json({ error: 'Failed to reset password. Please try again.' });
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
