-- ============================================================
-- FUNCTIONS
-- Extracted from Synapse PostgreSQL Schema
-- 3 functions total
-- ============================================================

-- 1. Auto-create user row on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.users (id, email, username, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
        NEW.raw_user_meta_data->>'full_name'
    );

    INSERT INTO public.user_profiles (user_id, interests, reading_level, preferences)
    VALUES (
        NEW.id,
        COALESCE(
            (
                SELECT array_agg(x)
                FROM jsonb_array_elements_text(
                    CASE
                        WHEN jsonb_typeof(NEW.raw_user_meta_data->'interests') = 'array'
                        THEN NEW.raw_user_meta_data->'interests'
                        ELSE '[]'::jsonb
                    END
                ) x
            ),
            '{}'::text[]
        ),
        COALESCE(
            NULLIF(NEW.raw_user_meta_data->>'reading_level', ''),
            NULLIF(NEW.raw_user_meta_data->>'level', ''),
            'beginner'
        )::reading_level_enum,
        CASE
            WHEN jsonb_typeof(NEW.raw_user_meta_data->'preferences') = 'object'
            THEN NEW.raw_user_meta_data->'preferences'
            ELSE '{}'::jsonb
        END
    );

    INSERT INTO public.streaks (user_id)
    VALUES (NEW.id);

    RETURN NEW;
END;
$$;

-- 2. Safe XP increment (race-condition-free)
CREATE OR REPLACE FUNCTION public.increment_xp(user_id UUID, amount INTEGER)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.users
  SET
    xp_points  = xp_points + amount,
    level      = FLOOR(SQRT((xp_points + amount) / 50.0)) + 1,
    updated_at = NOW()
  WHERE id = user_id;
END;
$$;

-- 3. Auto-update updated_at on notes
CREATE OR REPLACE FUNCTION public.handle_notes_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 4. Increment the number of users enrolled in a learning path
CREATE OR REPLACE FUNCTION public.increment_enrolled_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.learning_paths
    SET enrolled_count = enrolled_count + 1
    WHERE id = NEW.path_id;
    RETURN NEW;
END;
$$;


-- 5. Returns provider (google/github/email) for each user from auth.identities
CREATE OR REPLACE FUNCTION public.get_user_providers()
RETURNS TABLE(user_id uuid, provider text)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT DISTINCT ON (user_id) user_id, provider
  FROM auth.identities
  ORDER BY user_id, created_at ASC;
$$;

-- 6. Updates the book rating
CREATE OR REPLACE FUNCTION public.update_book_rating_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE public.books
    SET 
      avg_rating = (
        SELECT ROUND(AVG(rating)::numeric, 2) 
        FROM public.book_ratings 
        WHERE book_id = NEW.book_id
      ),
      total_ratings = (
        SELECT COUNT(*) 
        FROM public.book_ratings 
        WHERE book_id = NEW.book_id
      )
    WHERE id = NEW.book_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.books
    SET 
      avg_rating = COALESCE((
        SELECT ROUND(AVG(rating)::numeric, 2) 
        FROM public.book_ratings 
        WHERE book_id = OLD.book_id
      ), 0),
      total_ratings = (
        SELECT COUNT(*) 
        FROM public.book_ratings 
        WHERE book_id = OLD.book_id
      )
    WHERE id = OLD.book_id;
  END IF;
  RETURN NULL;
END;
$$;