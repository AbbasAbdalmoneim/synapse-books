-- Create a function to read provider from auth.identities
-- Needed because auth schema tables aren't exposed via REST API
CREATE OR REPLACE FUNCTION public.get_user_providers()
RETURNS TABLE(user_id uuid, provider text)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT DISTINCT ON (user_id) user_id, provider
  FROM auth.identities
  ORDER BY user_id, created_at ASC;
$$;
