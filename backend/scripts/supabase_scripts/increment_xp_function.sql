-- ============================================================
-- Run this in Supabase SQL Editor AFTER the main schema.
-- It creates a safe server-side function to increment XP
-- without race conditions (two requests at the same time).
-- ============================================================

CREATE OR REPLACE FUNCTION public.increment_xp(user_id UUID, amount INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE public.users
  SET
    xp_points  = xp_points + amount,
    -- Advanced level formula matching gamification.js: 
    -- level = floor(sqrt(xp / 50)) + 1
    level      = FLOOR(SQRT((xp_points + amount) / 50.0)) + 1,
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
