-- ============================================================
-- ENUMS
-- Extracted from Synapse PostgreSQL Schema
-- ============================================================

CREATE TYPE public.reading_level_enum AS ENUM ('beginner', 'intermediate', 'advanced');

CREATE TYPE public.difficulty_enum AS ENUM ('beginner', 'intermediate', 'advanced');

CREATE TYPE public.book_status_enum AS ENUM ('not_started', 'in_progress', 'completed', 'paused');

CREATE TYPE public.path_status_enum AS ENUM ('active', 'completed', 'archived');

CREATE TYPE public.chat_role_enum AS ENUM ('user', 'assistant');

CREATE TYPE public.badge_criteria_enum AS ENUM ('books_completed', 'quiz_score', 'streak_days', 'xp_threshold', 'chapters_read');
