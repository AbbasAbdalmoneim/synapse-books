-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- Extracted from Synapse PostgreSQL Schema
-- ============================================================

-- ═══════════════════════════════════════════════════════════
-- ENABLE RLS ON ALL TABLES
-- ═══════════════════════════════════════════════════════════

ALTER TABLE public.users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_paths     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_path_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_path_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_book_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_transactions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_quests       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quest_definitions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_daily_activity   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tracker        ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════
-- USERS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "users_select_own" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_update_own" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- ═══════════════════════════════════════════════════════════
-- USER PROFILES
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "profiles_select_own" ON public.user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "profiles_insert_own" ON public.user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "profiles_update_own" ON public.user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- BOOKS & CHAPTERS (publicly readable)
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "books_select_all" ON public.books
    FOR SELECT USING (true);

CREATE POLICY "chapters_select_all" ON public.chapters
    FOR SELECT USING (true);

-- ═══════════════════════════════════════════════════════════
-- BOOK RATINGS
-- ═══════════════════════════════════════════════════════════

-- 4. RLS Policies for book_ratings
-- Users can see all ratings
CREATE POLICY "Anyone can view ratings" 
ON public.book_ratings FOR SELECT 
USING (true);

-- Users can insert their own rating
CREATE POLICY "Users can insert own rating" 
ON public.book_ratings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own rating
CREATE POLICY "Users can update own rating" 
ON public.book_ratings FOR UPDATE 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own rating
CREATE POLICY "Users can delete own rating" 
ON public.book_ratings FOR DELETE 
USING (auth.uid() = user_id);


-- ═══════════════════════════════════════════════════════════
-- LEARNING PATHS
-- ═══════════════════════════════════════════════════════════

-- NOTE: The learning_paths table currently does NOT have a user_id column.
-- The RLS policies below assume user_id exists. Either:
--   1. Add user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE to learning_paths, or
--   2. Change these policies to use a different ownership model (e.g., created_by).
-- See tables.sql for the current table definition.

CREATE POLICY "paths_select_all_non_ai" ON public.learning_paths
    FOR SELECT USING (is_ai_generated = false);

CREATE POLICY "paths_select_own_ai" ON public.learning_paths
    FOR SELECT USING (auth.uid() = user_id AND is_ai_generated = true);

CREATE POLICY "paths_insert_own" ON public.learning_paths
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "paths_update_own" ON public.learning_paths
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "paths_delete_own" ON public.learning_paths
    FOR DELETE USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- LEARNING PATH BOOKS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "path_books_select_all_non_ai" ON public.learning_path_books
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.learning_paths lp
            WHERE lp.id = path_id AND lp.is_ai_generated = false
        )
    );

CREATE POLICY "path_books_select_own_ai" ON public.learning_path_books
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.learning_paths lp
            WHERE lp.id = path_id AND lp.user_id = auth.uid() AND lp.is_ai_generated = true
        )
    );

-- ═══════════════════════════════════════════════════════════
-- LEARNING PATH SECTIONS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "sections_select_all_non_ai" ON public.learning_path_sections
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.learning_paths lp
            WHERE lp.id = path_id AND lp.is_ai_generated = false
        )
    );

CREATE POLICY "sections_select_own_ai" ON public.learning_path_sections
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.learning_paths lp
            WHERE lp.id = path_id AND lp.user_id = auth.uid() AND lp.is_ai_generated = true
        )
    );

-- ═══════════════════════════════════════════════════════════
-- USER BOOK PROGRESS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "progress_select_own" ON public.user_book_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "progress_insert_own" ON public.user_book_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "progress_update_own" ON public.user_book_progress
    FOR UPDATE USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- CHAT SESSIONS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "sessions_select_own" ON public.chat_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "sessions_insert_own" ON public.chat_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- CHAT MESSAGES
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "messages_select_own" ON public.chat_messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.chat_sessions cs
            WHERE cs.id = session_id AND cs.user_id = auth.uid()
        )
    );

CREATE POLICY "messages_insert_own" ON public.chat_messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.chat_sessions cs
            WHERE cs.id = session_id AND cs.user_id = auth.uid()
        )
    );

-- ═══════════════════════════════════════════════════════════
-- QUIZZES (publicly readable)
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "quizzes_select_all" ON public.quizzes
    FOR SELECT USING (true);

-- ═══════════════════════════════════════════════════════════
-- QUIZ ATTEMPTS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "attempts_select_own" ON public.quiz_attempts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "attempts_insert_own" ON public.quiz_attempts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- BADGES (publicly readable)
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "badges_select_all" ON public.badges
    FOR SELECT USING (true);

CREATE POLICY "user_badges_select_own" ON public.user_badges
    FOR SELECT USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- STREAKS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "streaks_select_own" ON public.streaks
    FOR SELECT USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- BOOKMARKS
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "bookmarks_select_own" ON public.bookmarks
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "bookmarks_insert_own" ON public.bookmarks
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "bookmarks_delete_own" ON public.bookmarks
    FOR DELETE USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- NOTES
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "notes_select_own" ON public.notes
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "notes_insert_own" ON public.notes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "notes_update_own" ON public.notes
    FOR UPDATE USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "notes_delete_own" ON public.notes
    FOR DELETE USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- USER DAILY ACTIVITY
-- ═══════════════════════════════════════════════════════════

CREATE POLICY "activity_select_own" ON public.user_daily_activity
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "activity_insert_own" ON public.user_daily_activity
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "activity_select_admin" ON public.user_daily_activity
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'));
