-- ============================================================
-- E-Learning Platform — Supabase PostgreSQL Schema
-- Run this in: Supabase Dashboard > SQL Editor > New Query
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE reading_level_enum   AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE difficulty_enum      AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE book_status_enum     AS ENUM ('not_started', 'in_progress', 'completed', 'paused');
CREATE TYPE path_status_enum     AS ENUM ('active', 'completed', 'archived');
CREATE TYPE chat_role_enum       AS ENUM ('user', 'assistant');
CREATE TYPE badge_criteria_enum  AS ENUM ('books_completed', 'quiz_score', 'streak_days', 'xp_threshold', 'chapters_read');


-- ============================================================
-- 1. USERS
-- Extends Supabase Auth (auth.users). Stores XP & level
-- for fast gamification queries without joins.
-- ============================================================

CREATE TABLE public.users (
    id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email          TEXT NOT NULL UNIQUE,
    username       TEXT NOT NULL UNIQUE,
    bio            TEXT,
    phone          TEXT UNIQUE,
    full_name   TEXT,
    avatar_url     TEXT,
    xp_points      INTEGER NOT NULL DEFAULT 0,
    level          INTEGER NOT NULL DEFAULT 1,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.users IS 'Public user profiles, extends Supabase auth.users.';
COMMENT ON COLUMN public.users.xp_points IS 'Accumulated experience points for gamification.';
COMMENT ON COLUMN public.users.level IS 'Computed level derived from xp_points, updated via trigger or edge function.';


-- ============================================================
-- 2. USER_PROFILES
-- Onboarding data: interests, reading level, preferences.
-- Kept separate from users so it can be re-evaluated
-- independently (e.g. re-generating learning paths).
-- ============================================================

CREATE TABLE public.user_profiles (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    interests        TEXT[]                  DEFAULT '{}',
    reading_level    reading_level_enum      NOT NULL DEFAULT 'beginner',
    native_language  TEXT                    DEFAULT 'en',
    preferences      JSONB                   NOT NULL DEFAULT '{}',
    -- preferences shape example:
    -- { "dark_mode": true, "font_size": "medium", "notifications": true }
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.user_profiles IS 'Mutable onboarding data: interests, level, UI preferences.';
COMMENT ON COLUMN public.user_profiles.interests IS 'Array of interest tags e.g. ["science", "history", "programming"].';
COMMENT ON COLUMN public.user_profiles.preferences IS 'Flexible JSONB for UI settings (dark mode, font size, etc.).';


-- ============================================================
-- 3. BOOKS
-- Core content catalog.
-- ============================================================

CREATE TABLE public.books (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title            TEXT NOT NULL,
    author           TEXT NOT NULL,
    description      TEXT,
    cover_url        TEXT,
    genres           TEXT[]              DEFAULT '{}',
    tags             TEXT[]              DEFAULT '{}',
    difficulty_level difficulty_enum     NOT NULL DEFAULT 'beginner',
    total_pages      INTEGER             NOT NULL DEFAULT 0,
    language         TEXT                NOT NULL DEFAULT 'en',
    isbn             TEXT,
    published_at     TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.books IS 'Master catalog of all books available on the platform.';
COMMENT ON COLUMN public.books.genres IS 'Broad genre tags e.g. ["science", "self-help"].';
COMMENT ON COLUMN public.books.tags IS 'Fine-grained topic tags used for semantic filtering.';
COMMENT ON COLUMN public.books.difficulty_level IS 'Used to filter books by user reading level at signup.';


-- ============================================================
-- 4. CHAPTERS
-- Sub-divisions of books. Critical for scoping AI chat
-- context: a user on page 47 maps to a specific chapter,
-- which then filters ChromaDB embeddings for RAG.
-- ============================================================

CREATE TABLE public.chapters (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id         UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_number  INTEGER NOT NULL,
    title           TEXT,
    page_start      INTEGER NOT NULL,
    page_end        INTEGER NOT NULL,
    UNIQUE (book_id, chapter_number)
);

COMMENT ON TABLE public.chapters IS 'Chapter boundaries within a book. Used to scope AI chat RAG queries.';
COMMENT ON COLUMN public.chapters.page_start IS 'First page of this chapter (inclusive).';
COMMENT ON COLUMN public.chapters.page_end IS 'Last page of this chapter (inclusive).';


-- ============================================================
-- 5. LEARNING_PATHS
-- AI-generated reading sequences per user.
-- book_sequence JSONB stores the generation metadata/rationale
-- from the LLM; actual ordered list is in learning_path_books.
-- ============================================================

create table public.learning_paths (
  id uuid not null default gen_random_uuid (),
  title text not null,
  description text null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  difficulty_level public.difficulty_enum not null default 'beginner'::difficulty_enum,
  target_interests text[] null default '{}'::text[],
  tags text[] null default '{}'::text[],
  cover_url text null,
  enrolled_count integer not null default 0,
  sections bigint not null,
  constraint learning_paths_pkey primary key (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.learning_paths IS 'AI-generated ordered reading plans per user.';
COMMENT ON COLUMN public.learning_paths.book_sequence IS 'LLM generation metadata snapshot (model used, summary, rationale).';


-- ============================================================
-- 6. LEARNING_PATH_BOOKS
-- Ordered join table between learning_paths and books.
-- position determines reading order.
-- rationale stores the AI explanation for ordering.
-- ============================================================

create table public.learning_path_books (
  id uuid not null default gen_random_uuid (),
  path_id uuid not null,
  book_id uuid not null,
  position integer not null,
  constraint learning_path_books_pkey primary key (id),
  constraint learning_path_books_path_id_book_id_key unique (path_id, book_id),
  constraint learning_path_books_path_id_position_key unique (path_id, "position"),
  constraint learning_path_books_book_id_fkey foreign KEY (book_id) references books (id) on delete CASCADE,
  constraint learning_path_books_path_id_fkey foreign KEY (path_id) references learning_paths (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_learning_path_books_path_id on public.learning_path_books using btree (path_id) TABLESPACE pg_default;

create index IF not exists idx_learning_path_books_book_id on public.learning_path_books using btree (book_id) TABLESPACE pg_default;

COMMENT ON TABLE public.learning_path_books IS 'Ordered books within a learning path.';
COMMENT ON COLUMN public.learning_path_books.position IS 'Reading order index (1-based).';
COMMENT ON COLUMN public.learning_path_books.rationale IS 'AI-generated explanation for why this book appears at this position.';


-- ============================================================
-- 7. USER_BOOK_PROGRESS
-- Tracks per-user reading progress for each book.
-- completion_pct is stored denormalized for fast
-- progress-bar rendering without runtime division.
-- ============================================================

CREATE TABLE public.user_book_progress (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    book_id         UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    current_page    INTEGER NOT NULL DEFAULT 0,
    completion_pct  FLOAT   NOT NULL DEFAULT 0.0,  -- derived: current_page / total_pages
    status          book_status_enum NOT NULL DEFAULT 'not_started',
    last_read_at    TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, book_id)
);

COMMENT ON TABLE public.user_book_progress IS 'Per-user reading progress for each book.';
COMMENT ON COLUMN public.user_book_progress.completion_pct IS 'Denormalized completion percentage (0.0–1.0). Update alongside current_page.';
COMMENT ON COLUMN public.user_book_progress.status IS 'not_started | in_progress | completed | paused.';


-- ============================================================
-- 8. CHAT_SESSIONS
-- A session ties together a user, a book, and the specific
-- chapter + page they were on when the conversation started.
-- This triple drives the ChromaDB RAG filter.
-- ============================================================

CREATE TABLE public.chat_sessions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    book_id       UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_id    UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
    page_context  INTEGER,
    started_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ended_at      TIMESTAMPTZ
);

COMMENT ON TABLE public.chat_sessions IS 'AI chat sessions scoped to a book and chapter.';
COMMENT ON COLUMN public.chat_sessions.chapter_id IS 'Used to filter ChromaDB embeddings to only the relevant chapter.';
COMMENT ON COLUMN public.chat_sessions.page_context IS 'Exact page the user was on when starting the session.';


-- ============================================================
-- 9. CHAT_MESSAGES
-- Individual messages within a chat session.
-- citations JSONB stores which ChromaDB chunk IDs or
-- page ranges the AI referenced in its response.
-- ============================================================

CREATE TABLE public.chat_messages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id  UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
    role        chat_role_enum NOT NULL,
    content     TEXT NOT NULL,
    citations   JSONB DEFAULT '[]',
    -- citations shape example:
    -- [{ "chunk_id": "...", "page_start": 44, "page_end": 46, "excerpt": "..." }]
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.chat_messages IS 'Individual messages in an AI chat session.';
COMMENT ON COLUMN public.chat_messages.role IS 'user | assistant.';
COMMENT ON COLUMN public.chat_messages.citations IS 'ChromaDB chunk IDs and page ranges cited by the AI in this message.';


-- ============================================================
-- 10. QUIZZES
-- AI-generated quizzes scoped to a book or chapter.
-- questions JSONB stores the full question set so no
-- separate quiz_questions table is needed (quizzes are
-- generated once and read-heavy).
-- ============================================================

CREATE TABLE public.quizzes (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id       UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    chapter_id    UUID REFERENCES public.chapters(id) ON DELETE SET NULL,
    title         TEXT,
    difficulty    difficulty_enum NOT NULL DEFAULT 'beginner',
    questions     JSONB NOT NULL DEFAULT '[]',
    -- questions shape example:
    -- [
    --   {
    --     "question": "What is ...?",
    --     "options": ["A", "B", "C", "D"],
    --     "correct_index": 2,
    --     "explanation": "Because ..."
    --   }
    -- ]
    generated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.quizzes IS 'AI-generated quizzes for books or specific chapters.';
COMMENT ON COLUMN public.quizzes.questions IS 'Full question array stored as JSONB. Each item has question, options[], correct_index, explanation.';


-- ============================================================
-- 11. QUIZ_ATTEMPTS
-- Records each time a user takes a quiz.
-- score is stored denormalized for leaderboard queries.
-- answers JSONB stores the user's chosen option indices.
-- ============================================================

CREATE TABLE public.quiz_attempts (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    quiz_id       UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    score         INTEGER NOT NULL DEFAULT 0,
    max_score     INTEGER NOT NULL DEFAULT 0,
    answers       JSONB NOT NULL DEFAULT '[]',
    -- answers shape example:
    -- [{ "question_index": 0, "chosen_index": 2 }, ...]
    completed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.quiz_attempts IS 'Each attempt a user makes on a quiz.';
COMMENT ON COLUMN public.quiz_attempts.score IS 'Denormalized score for fast leaderboard queries.';
COMMENT ON COLUMN public.quiz_attempts.answers IS 'Array of chosen option indices matching the questions array in quizzes.';


-- ============================================================
-- 12. BADGES
-- Defines all available badges and their earn criteria.
-- criteria_type is an enum; criteria_value is flexible JSONB
-- so new badge types can be added without schema changes.
-- ============================================================

CREATE TABLE public.badges (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name             TEXT NOT NULL UNIQUE,
    description      TEXT,
    icon_url         TEXT,
    criteria_type    badge_criteria_enum NOT NULL,
    criteria_value   JSONB NOT NULL DEFAULT '{}',
    -- criteria_value shape examples:
    -- books_completed:  { "count": 5 }
    -- quiz_score:       { "min_score_pct": 90 }
    -- streak_days:      { "days": 7 }
    -- xp_threshold:     { "xp": 1000 }
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.badges IS 'Gamification badge definitions and earn criteria.';
COMMENT ON COLUMN public.badges.criteria_type IS 'Type of condition that must be met to earn this badge.';
COMMENT ON COLUMN public.badges.criteria_value IS 'Threshold values for the criteria. Shape varies by criteria_type.';


-- ============================================================
-- 13. USER_BADGES
-- Records which badges a user has earned and when.
-- Badge-check logic runs in a Supabase Edge Function
-- triggered after XP updates or quiz completions.
-- ============================================================

CREATE TABLE public.user_badges (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    badge_id    UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
    earned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, badge_id)
);

COMMENT ON TABLE public.user_badges IS 'Badges earned by each user.';


-- ============================================================
-- 14. STREAKS
-- One row per user. Updated daily by a scheduled
-- Edge Function. Any reading/quiz/chat activity counts.
-- ============================================================

CREATE TABLE public.streaks (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    current_streak       INTEGER NOT NULL DEFAULT 0,
    longest_streak       INTEGER NOT NULL DEFAULT 0,
    last_activity_date   DATE,
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.streaks IS 'Daily activity streak per user. Updated by Edge Function or trigger.';
COMMENT ON COLUMN public.streaks.last_activity_date IS 'Date of last qualifying activity. Used to determine if streak is broken.';


-- ============================================================
-- 15. BOOKMARKS
-- User-saved page positions with optional notes.
-- ============================================================

CREATE TABLE public.bookmarks (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    book_id      UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    page_number  INTEGER NOT NULL,
    note         TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.bookmarks IS 'User bookmarks within books, with optional annotations.';


-- ============================================================
-- INDEXES
-- Covers the most common query patterns.
-- ============================================================

-- User lookups
CREATE INDEX idx_user_profiles_user_id         ON public.user_profiles(user_id);

-- Book filtering
CREATE INDEX idx_books_difficulty              ON public.books(difficulty_level);
CREATE INDEX idx_books_genres                  ON public.books USING GIN(genres);
CREATE INDEX idx_books_tags                    ON public.books USING GIN(tags);

-- Chapter lookups by book
CREATE INDEX idx_chapters_book_id              ON public.chapters(book_id);

-- Learning paths
CREATE INDEX idx_learning_paths_user_id        ON public.learning_paths(user_id);
CREATE INDEX idx_learning_path_books_path_id   ON public.learning_path_books(path_id);
CREATE INDEX idx_learning_path_books_book_id   ON public.learning_path_books(book_id);

-- Reading progress
CREATE INDEX idx_progress_user_id              ON public.user_book_progress(user_id);
CREATE INDEX idx_progress_book_id              ON public.user_book_progress(book_id);
CREATE INDEX idx_progress_status               ON public.user_book_progress(status);

-- Chat
CREATE INDEX idx_chat_sessions_user_id         ON public.chat_sessions(user_id);
CREATE INDEX idx_chat_sessions_book_id         ON public.chat_sessions(book_id);
CREATE INDEX idx_chat_sessions_chapter_id      ON public.chat_sessions(chapter_id);
CREATE INDEX idx_chat_messages_session_id      ON public.chat_messages(session_id);
CREATE INDEX idx_chat_messages_created_at      ON public.chat_messages(created_at);

-- Quizzes
CREATE INDEX idx_quizzes_book_id               ON public.quizzes(book_id);
CREATE INDEX idx_quizzes_chapter_id            ON public.quizzes(chapter_id);
CREATE INDEX idx_quiz_attempts_user_id         ON public.quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_quiz_id         ON public.quiz_attempts(quiz_id);

-- Gamification
CREATE INDEX idx_user_badges_user_id           ON public.user_badges(user_id);
CREATE INDEX idx_bookmarks_user_book           ON public.bookmarks(user_id, book_id);

-- Leaderboard (sort by XP descending)
CREATE INDEX idx_users_xp_points               ON public.users(xp_points DESC);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Enable RLS on all tables. Users can only read/write
-- their own data. Books and badges are publicly readable.
-- ============================================================

ALTER TABLE public.users              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_paths     ENABLE ROW LEVEL SECURITY;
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

-- Users: own row only
CREATE POLICY "users_select_own"  ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_update_own"  ON public.users FOR UPDATE USING (auth.uid() = id);

-- User profiles: own row only
CREATE POLICY "profiles_select_own" ON public.user_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "profiles_insert_own" ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "profiles_update_own" ON public.user_profiles FOR UPDATE USING (auth.uid() = user_id);

-- Books & chapters: publicly readable (no auth required)
CREATE POLICY "books_select_all"    ON public.books    FOR SELECT USING (true);
CREATE POLICY "chapters_select_all" ON public.chapters FOR SELECT USING (true);

-- Learning paths: own only
CREATE POLICY "paths_select_own"  ON public.learning_paths FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "paths_insert_own"  ON public.learning_paths FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "paths_update_own"  ON public.learning_paths FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "paths_delete_own"  ON public.learning_paths FOR DELETE USING (auth.uid() = user_id);

-- Learning path books: readable if user owns the path
CREATE POLICY "path_books_select_own" ON public.learning_path_books FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.learning_paths lp
        WHERE lp.id = path_id AND lp.user_id = auth.uid()
    ));

-- Progress: own only
CREATE POLICY "progress_select_own" ON public.user_book_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "progress_insert_own" ON public.user_book_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "progress_update_own" ON public.user_book_progress FOR UPDATE USING (auth.uid() = user_id);

-- Chat sessions: own only
CREATE POLICY "sessions_select_own" ON public.chat_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "sessions_insert_own" ON public.chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Chat messages: readable if user owns the session
CREATE POLICY "messages_select_own" ON public.chat_messages FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.chat_sessions cs
        WHERE cs.id = session_id AND cs.user_id = auth.uid()
    ));
CREATE POLICY "messages_insert_own" ON public.chat_messages FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.chat_sessions cs
        WHERE cs.id = session_id AND cs.user_id = auth.uid()
    ));

-- Quizzes: publicly readable
CREATE POLICY "quizzes_select_all" ON public.quizzes FOR SELECT USING (true);

-- Quiz attempts: own only
CREATE POLICY "attempts_select_own" ON public.quiz_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "attempts_insert_own" ON public.quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Badges: publicly readable
CREATE POLICY "badges_select_all"      ON public.badges      FOR SELECT USING (true);
CREATE POLICY "user_badges_select_own" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);

-- Streaks: own only
CREATE POLICY "streaks_select_own" ON public.streaks FOR SELECT USING (auth.uid() = user_id);

-- Bookmarks: own only
CREATE POLICY "bookmarks_select_own" ON public.bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "bookmarks_insert_own" ON public.bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "bookmarks_delete_own" ON public.bookmarks FOR DELETE USING (auth.uid() = user_id);


-- ============================================================
-- TRIGGER: auto-create user row on auth.users insert
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, username, full_name, avatar_url)
    VALUES (
        NEW.id, 
        NEW.email, 
        COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)), 
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );

    INSERT INTO public.user_profiles (user_id)
    VALUES (NEW.id);

    INSERT INTO public.streaks (user_id)
    VALUES (NEW.id);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- END OF MIGRATION
-- ============================================================