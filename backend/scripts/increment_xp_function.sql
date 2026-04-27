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
    -- Simple level formula: level = 1 + floor(xp / 500)
    -- Level 1: 0–499 XP, Level 2: 500–999 XP, etc.
    level      = 1 + FLOOR((xp_points + amount) / 500),
    updated_at = NOW()
  WHERE id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
