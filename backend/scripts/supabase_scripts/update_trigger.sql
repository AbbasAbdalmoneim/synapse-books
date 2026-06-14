CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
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
