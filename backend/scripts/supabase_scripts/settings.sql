-- Settings table for admin panel configuration
CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed default settings
INSERT INTO public.settings (key, value) VALUES
  ('general', '{"platform_name":"Synapse","support_email":"","registration_open":true,"maintenance_mode":false}'),
  ('ai', '{"model":"llama-3.3-70b-versatile","temperature":0.7,"max_tokens":4096}'),
  ('gamification', '{"xp_per_page":5,"daily_xp_cap":500,"streak_bonus_3day":1.2,"streak_bonus_7day":1.5,"quiz_xp_tiers":[25,15,10,5]}'),
  ('security', '{"signup_open":true,"blocked_email_domains":[],"session_timeout_hours":72}'),
  ('appearance', '{"primary_color":"#667eea","logo_url":null}')
ON CONFLICT (key) DO NOTHING;
