const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');

router.post('/', authenticate, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('user_daily_activity')
      .upsert(
        { user_id: req.user.id, activity_date: new Date().toISOString().split('T')[0] },
        { onConflict: 'user_id,activity_date', ignoreDuplicates: true }
      );
    if (error) throw error;
    res.json({ ok: true });
  } catch (err) {
    console.error('Visit track error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
