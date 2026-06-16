-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.
-- THIS IS THE CURRENT SCHEMA OF THE PROJECT ON SUPABASE

CREATE TABLE public.users (
  id uuid NOT NULL,
  email text NOT NULL UNIQUE,
  full_name text,
  avatar_url text,
  xp_points integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  username text UNIQUE,
  bio text,
  phone text,
  role text NOT NULL DEFAULT 'user'::text CHECK (role = ANY (ARRAY['user'::text, 'admin'::text])),
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.user_profiles (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  interests ARRAY DEFAULT '{}'::text[],
  reading_level USER-DEFINED NOT NULL DEFAULT 'beginner'::reading_level_enum,
  native_language text DEFAULT 'en'::text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_profiles_pkey PRIMARY KEY (id),
  CONSTRAINT user_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);
CREATE TABLE public.books (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  title text NOT NULL UNIQUE,
  author text NOT NULL,
  description text,
  cover_url text,
  genres ARRAY DEFAULT '{}'::text[],
  tags ARRAY DEFAULT '{}'::text[],
  difficulty_level USER-DEFINED NOT NULL DEFAULT 'beginner'::difficulty_enum,
  total_pages integer NOT NULL DEFAULT 0,
  language text NOT NULL DEFAULT 'en'::text,
  isbn text,
  published_in text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  r2_key text UNIQUE,
  avg_rating NUMERIC(3,2) DEFAULT 0,
  total_ratings integer DEFAULT 0,
  CONSTRAINT books_pkey PRIMARY KEY (id)
);
CREATE TABLE public.chapters (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL,
  chapter_number integer,
  title text,
  page_start integer NOT NULL,
  page_end integer,
  CONSTRAINT chapters_pkey PRIMARY KEY (id),
  CONSTRAINT chapters_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id),
  CONSTRAINT chapters_book_chapter_unique UNIQUE(book_id, chapter_number)
);
CREATE TABLE public.learning_paths (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  difficulty_level USER-DEFINED NOT NULL DEFAULT 'beginner'::difficulty_enum,
  target_interests ARRAY DEFAULT '{}'::text[],
  tags ARRAY DEFAULT '{}'::text[],
  cover_url text,
  enrolled_count integer NOT NULL DEFAULT 0,
  sections bigint NOT NULL,
  CONSTRAINT learning_paths_pkey PRIMARY KEY (id)
);
CREATE TABLE public.learning_path_books (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  path_id uuid NOT NULL,
  book_id uuid NOT NULL,
  position integer NOT NULL,
  section bigint NOT NULL DEFAULT '1'::bigint,
  CONSTRAINT learning_path_books_pkey PRIMARY KEY (id),
  CONSTRAINT learning_path_books_path_id_fkey FOREIGN KEY (path_id) REFERENCES public.learning_paths(id),
  CONSTRAINT learning_path_books_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id)
);
CREATE TABLE public.user_book_progress (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  book_id uuid NOT NULL,
  current_page integer NOT NULL DEFAULT 0,
  completion_pct double precision NOT NULL DEFAULT 0.0,
  status USER-DEFINED NOT NULL DEFAULT 'not_started'::book_status_enum,
  last_read_at timestamp with time zone,
  completed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_book_progress_pkey PRIMARY KEY (id),
  CONSTRAINT user_book_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT user_book_progress_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id),
  CONSTRAINT user_book_progress_user_book_unique UNIQUE(user_id, book_id)
);
CREATE TABLE public.chat_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  book_id uuid NOT NULL,
  chapter_id uuid,
  page_context integer,
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  ended_at timestamp with time zone,
  CONSTRAINT chat_sessions_pkey PRIMARY KEY (id),
  CONSTRAINT chat_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT chat_sessions_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id),
  CONSTRAINT chat_sessions_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id)
);
CREATE TABLE public.chat_messages (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  role USER-DEFINED NOT NULL,
  content text NOT NULL,
  citations jsonb DEFAULT '[]'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT chat_messages_pkey PRIMARY KEY (id),
  CONSTRAINT chat_messages_session_id_fkey FOREIGN KEY (session_id) REFERENCES public.chat_sessions(id)
);
CREATE TABLE public.quizzes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL,
  chapter_id uuid,
  title text,
  difficulty USER-DEFINED NOT NULL DEFAULT 'beginner'::difficulty_enum,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  generated_at timestamp with time zone NOT NULL DEFAULT now(),
  user_id uuid NOT NULL,
  success boolean NOT NULL,
  CONSTRAINT quizzes_pkey PRIMARY KEY (id),
  CONSTRAINT quizzes_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id),
  CONSTRAINT quizzes_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id),
  CONSTRAINT quizzes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);
CREATE TABLE public.quiz_attempts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  score integer NOT NULL DEFAULT 0,
  max_score integer NOT NULL DEFAULT 0,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  completed_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT quiz_attempts_pkey PRIMARY KEY (id),
  CONSTRAINT quiz_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT quiz_attempts_quiz_id_fkey FOREIGN KEY (quiz_id) REFERENCES public.quizzes(id)
);
CREATE TABLE public.badges (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon_url text,
  criteria_type USER-DEFINED NOT NULL,
  criteria_value jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT badges_pkey PRIMARY KEY (id)
);
CREATE TABLE public.user_badges (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  badge_id uuid NOT NULL,
  earned_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_badges_pkey PRIMARY KEY (id),
  CONSTRAINT user_badges_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT user_badges_badge_id_fkey FOREIGN KEY (badge_id) REFERENCES public.badges(id)
);
CREATE TABLE public.streaks (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  last_activity_date date,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT streaks_pkey PRIMARY KEY (id),
  CONSTRAINT streaks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);
CREATE TABLE public.bookmarks (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  book_id uuid NOT NULL,
  page_number integer NOT NULL,
  note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT bookmarks_pkey PRIMARY KEY (id),
  CONSTRAINT bookmarks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT bookmarks_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id)
);
CREATE TABLE public.user_learning_paths (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  path_id uuid NOT NULL,
  status USER-DEFINED NOT NULL DEFAULT 'active'::path_status_enum,
  enrolled_at timestamp with time zone NOT NULL DEFAULT now(),
  completed_at timestamp with time zone,
  CONSTRAINT user_learning_paths_pkey PRIMARY KEY (id),
  CONSTRAINT user_learning_paths_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT user_learning_paths_path_id_fkey FOREIGN KEY (path_id) REFERENCES public.learning_paths(id)
);
CREATE TABLE public.notes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid,
  book_id uuid,
  book_title text,
  chapter_id uuid,
  chapter_title text,
  page_number integer,
  content jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT notes_pkey PRIMARY KEY (id),
  CONSTRAINT notes_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT notes_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id),
  CONSTRAINT notes_chapter_id_fkey FOREIGN KEY (chapter_id) REFERENCES public.chapters(id)
);
CREATE TABLE public.learning_path_sections (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  path_id uuid NOT NULL,
  title text NOT NULL,
  position integer NOT NULL,
  description text,
  CONSTRAINT learning_path_sections_pkey PRIMARY KEY (id),
  CONSTRAINT learning_path_sections_path_id_fkey FOREIGN KEY (path_id) REFERENCES public.learning_paths(id)
);
CREATE TABLE public.book_ratings (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL,
  user_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT book_ratings_pkey PRIMARY KEY (id),
  CONSTRAINT book_ratings_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id),
  CONSTRAINT book_ratings_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT book_ratings_user_book_unique UNIQUE(user_id, book_id)
);