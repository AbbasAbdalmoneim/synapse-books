const express = require('express');
const router = express.Router();
const { supabaseAdmin } = require('../lib/supabase');

const PUBLIC_KEYS = new Set(['general', 'appearance']);

router.get('/public', async (req, res) => {
  res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=3600');
  try {
    const { data, error } = await supabaseAdmin
      .from('settings')
      .select('key, value');
    if (error) throw error;

    const result = {};
    (data || []).forEach(s => {
      if (PUBLIC_KEYS.has(s.key)) {
        if (s.key === 'general') {
          result.platform_name = s.value.platform_name || 'Synapse';
          result.support_email = s.value.support_email || '';
          result.maintenance_mode = !!s.value.maintenance_mode;
          result.registration_open = s.value.registration_open !== false;
        } else {
          result[s.key] = s.value;
        }
      }
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
