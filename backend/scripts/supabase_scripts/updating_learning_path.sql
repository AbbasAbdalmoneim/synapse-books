-- This script updates the learning path tables and schemas,
-- since we pivoted from generating the paths for each user
-- and opted for generating a set of paths and then allowing
-- each user to sign up for them.

---------------------------------------------------------------------------

-- 0. Drop dependent policies first (to avoid dependency errors)
DROP POLICY IF EXISTS "paths_select_own" ON public.learning_paths;
DROP POLICY IF EXISTS "paths_insert_own" ON public.learning_paths;
DROP POLICY IF EXISTS "paths_update_own" ON public.learning_paths;
DROP POLICY IF EXISTS "paths_delete_own" ON public.learning_paths;
DROP POLICY IF EXISTS "path_books_select_own" ON public.learning_path_books;

-- 1a. Modify the learning_paths table

-- Remove user ownership — paths are now platform-wide content
ALTER TABLE public.learning_paths DROP COLUMN user_id;
ALTER TABLE public.learning_paths DROP COLUMN book_sequence;

-- Add discoverability metadata
ALTER TABLE public.learning_paths ADD COLUMN difficulty_level difficulty_enum NOT NULL DEFAULT 'beginner';
ALTER TABLE public.learning_paths ADD COLUMN target_interests TEXT[] DEFAULT '{}';
ALTER TABLE public.learning_paths ADD COLUMN tags TEXT[] DEFAULT '{}';
ALTER TABLE public.learning_paths ADD COLUMN cover_url TEXT;
ALTER TABLE public.learning_paths ADD COLUMN enrolled_count INTEGER NOT NULL DEFAULT 0;


-- 1b. Create the user_learning_paths enrollment table
CREATE TABLE public.user_learning_paths (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    path_id       UUID NOT NULL REFERENCES public.learning_paths(id) ON DELETE CASCADE,
    status        path_status_enum NOT NULL DEFAULT 'active',
    enrolled_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at  TIMESTAMPTZ,
    UNIQUE (user_id, path_id)
);

-- Indexes
CREATE INDEX idx_user_learning_paths_user_id ON public.user_learning_paths(user_id);
CREATE INDEX idx_user_learning_paths_path_id ON public.user_learning_paths(path_id);

-- RLS
ALTER TABLE public.user_learning_paths ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ulp_select_own" ON public.user_learning_paths FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "ulp_insert_own" ON public.user_learning_paths FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "ulp_update_own" ON public.user_learning_paths FOR UPDATE USING (auth.uid() = user_id);


-- 1c. Update RLS on learning_paths — now publicly readable, admin-writable

-- Anyone authenticated can read paths
CREATE POLICY "paths_select_all" ON public.learning_paths FOR SELECT USING (true);


-- 1d. Update RLS on learning_path_books — readable by anyone authenticated

CREATE POLICY "path_books_select_all" ON public.learning_path_books FOR SELECT USING (true);


-- 1e. Increment enrolled_count when a user enrolls

CREATE OR REPLACE FUNCTION public.increment_enrolled_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.learning_paths
    SET enrolled_count = enrolled_count + 1
    WHERE id = NEW.path_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_user_enroll
    AFTER INSERT ON public.user_learning_paths
    FOR EACH ROW EXECUTE FUNCTION public.increment_enrolled_count();