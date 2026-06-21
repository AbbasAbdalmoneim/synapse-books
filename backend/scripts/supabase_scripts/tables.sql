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
  blocked boolean NOT NULL DEFAULT false,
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
  is_ai_generated boolean NOT NULL DEFAULT false,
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
DROP TABLE IF EXISTS public.user_badges CASCADE;
DROP TABLE IF EXISTS public.badges CASCADE;

CREATE TABLE public.badges (
  id text NOT NULL PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL,
  icon text NOT NULL DEFAULT '🏅',
  condition jsonb NOT NULL
);

CREATE TABLE public.user_badges (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  badge_id text NOT NULL REFERENCES public.badges(id),
  earned_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_badges_pkey PRIMARY KEY (id),
  CONSTRAINT user_badges_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);

INSERT INTO public.badges (id, name, description, icon, condition) VALUES
  ('first_steps',    'First Steps',    'Earn your first 10 XP',             '👟', '{"type":"xp_total","op":">=","value":10}'),
  ('xp_1000',        'Century Club',   'Earn 1000 XP',                      '⭐', '{"type":"xp_total","op":">=","value":1000}'),
  ('xp_5000',        'XP Master',      'Earn 5000 XP',                      '🌟', '{"type":"xp_total","op":">=","value":5000}'),
  ('rookie_reader',  'Rookie Reader',  'Reach Level 2',                     '📖', '{"type":"level","op":">=","value":2}'),
  ('avid_reader',    'Avid Reader',    'Reach Level 5',                     '📚', '{"type":"level","op":">=","value":5}'),
  ('book_worm',      'Book Worm',      'Reach Level 10',                    '🐛', '{"type":"level","op":">=","value":10}'),
  ('master_scholar', 'Master Scholar', 'Reach Level 15',                    '🎓', '{"type":"level","op":">=","value":15}'),
  ('legend',         'Legend',         'Reach Level 20',                    '👑', '{"type":"level","op":">=","value":20}'),
  ('streak_3',       'On Fire',        '3-day streak',                      '🔥', '{"type":"streak","op":">=","value":3}'),
  ('streak_7',       'Unstoppable',    '7-day streak',                      '⚡', '{"type":"streak","op":">=","value":7}'),
  ('streak_30',      'Dedicated',      '30-day streak',                     '💪', '{"type":"streak","op":">=","value":30}'),
  ('book_5',         'Bookworm',       'Finish 5 books',                    '📚', '{"type":"books_completed","op":">=","value":5}'),
  ('book_20',        'Bibliophile',    'Finish 20 books',                   '📚', '{"type":"books_completed","op":">=","value":20}'),
  ('explorer',       'Explorer',       'Start 5 different books',           '🗺️', '{"type":"books_started","op":">=","value":5}'),
  ('quiz_10',        'Quiz Taker',     'Pass 10 quizzes',                   '🧠', '{"type":"quizzes_passed","op":">=","value":10}'),
  ('perfectionist',  'Perfectionist',  'Get 100% on 5 quizzes',            '🎯', '{"type":"perfect_quizzes","op":">=","value":5}'),
  ('notes_5',        'Note Taker',     'Write 5 notes',                    '📝', '{"type":"notes_taken","op":">=","value":5}'),
  ('critic',         'Critic',         'Rate 10 books',                     '⭐', '{"type":"books_rated","op":">=","value":10}'),
  ('dedicated',      'Dedicated',      'Complete 10 daily quests',          '🎖️', '{"type":"quests_completed","op":">=","value":10}')
ON CONFLICT (id) DO NOTHING;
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

CREATE TABLE public.xp_transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount integer NOT NULL,
  source text NOT NULL,
  streak_bonus integer NOT NULL DEFAULT 0,
  total integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT xp_transactions_pkey PRIMARY KEY (id),
  CONSTRAINT xp_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);

CREATE INDEX idx_xp_transactions_user_source_date
  ON public.xp_transactions (user_id, source, created_at);

CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id),
  type TEXT NOT NULL CHECK (type IN (
    'welcome', 'level_up', 'achievement', 'streak',
    'reading_reminder', 'book_completed', 'book_first',
    'quest_alert', 'quest_completed', 'daily_message'
  )),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  is_seen BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT notifications_pkey PRIMARY KEY (id)
);

CREATE INDEX idx_notifications_user_unseen
  ON public.notifications (user_id, created_at DESC)
  WHERE is_seen = false;

CREATE TABLE public.quest_definitions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  action text NOT NULL UNIQUE,
  description text NOT NULL,
  reward integer NOT NULL,
  target integer NOT NULL DEFAULT 1,
  icon text DEFAULT '🎯',
  CONSTRAINT quest_definitions_pkey PRIMARY KEY (id)
);

INSERT INTO public.quest_definitions (action, description, reward, target, icon) VALUES
  ('read_10_pages', 'Read 10 pages', 20, 10, '📖'),
  ('read_30_pages', 'Read 30 pages', 40, 30, '📚'),
  ('complete_quiz', 'Complete a quiz', 25, 1, '🧠'),
  ('perfect_quiz', 'Get 100% on a quiz', 30, 1, '🌟'),
  ('take_note', 'Take a note', 15, 1, '📝'),
  ('chat_session', 'Chat with the tutor', 15, 1, '💬'),
  ('rate_book', 'Rate a book', 10, 1, '⭐'),
  ('complete_book', 'Finish a book', 50, 1, '✅')
ON CONFLICT (action) DO NOTHING;

DROP TABLE IF EXISTS public.daily_quests CASCADE;

CREATE TABLE public.daily_quests (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  date date NOT NULL,
  quest_id uuid NOT NULL,
  completed boolean NOT NULL DEFAULT false,
  claimed boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT daily_quests_pkey PRIMARY KEY (id),
  CONSTRAINT daily_quests_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT daily_quests_quest_id_fkey FOREIGN KEY (quest_id) REFERENCES public.quest_definitions(id)
);

CREATE TABLE public.user_daily_activity (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  activity_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT user_daily_activity_pkey PRIMARY KEY (id),
  CONSTRAINT user_daily_activity_user_date_unique UNIQUE (user_id, activity_date),
  CONSTRAINT user_daily_activity_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE TABLE public.daily_tracker (
  user_id uuid NOT NULL,
  date date NOT NULL,
  action text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, date, action),
  CONSTRAINT daily_tracker_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);

CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.settings (key, value) VALUES
  ('general', '{"platform_name":"Synapse","support_email":"","registration_open":true,"maintenance_mode":false}'),
  ('ai', '{"model":"llama-3.3-70b-versatile","temperature":0.7,"max_tokens":4096}'),
  ('gamification', '{"xp_per_page":5,"daily_xp_cap":500,"streak_bonus_3day":1.2,"streak_bonus_7day":1.5,"quiz_xp_tiers":[25,15,10,5]}'),
  ('security', '{"signup_open":true,"blocked_email_domains":[]}'),
  ('appearance', '{"primary_color":"#667eea","logo_url":null}')
ON CONFLICT (key) DO NOTHING;