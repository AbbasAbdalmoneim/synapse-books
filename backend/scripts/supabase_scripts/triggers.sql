-- ============================================================
-- TRIGGERS
-- Extracted from Synapse PostgreSQL Schema
-- 3 triggers total
-- ============================================================

-- 1. Auto-create user profile + streak on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Note: trigger handle_updated_at for notes is defined in notes_schema.sql
-- but included here for completeness.

-- 2. Auto-update notes.updated_at on row modification
CREATE TRIGGER handle_notes_updated_at
    BEFORE UPDATE ON public.notes
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_notes_updated_at();

-- 3. Increases count in learning path when a user enrolls
CREATE TRIGGER on_user_enroll
    AFTER INSERT ON public.user_learning_paths
    FOR EACH ROW
    EXECUTE FUNCTION public.increment_enrolled_count();

-- 4. Updates the average rating of a book each time a rating is submitted
CREATE TRIGGER on_rating_change
    AFTER INSERT ON public.book_ratings
    AFTER DELETE ON public.book_ratings
    AFTER UPDATE ON public.book_ratings
    FOR EACH ROW
    EXECUTE FUNCTION public.update_book_rating_stats;