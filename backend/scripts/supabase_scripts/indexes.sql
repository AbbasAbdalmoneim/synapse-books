-- Chapters
CREATE INDEX IF NOT EXISTS idx_chapters_book_id ON public.chapters(book_id);

-- User Book Progress
CREATE INDEX IF NOT EXISTS idx_user_book_progress_user_book ON public.user_book_progress(user_id, book_id);

-- Chat
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON public.chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_book ON public.chat_sessions(user_id, book_id);

-- Quizzes
CREATE INDEX IF NOT EXISTS idx_quizzes_book_user ON public.quizzes(book_id, user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_quiz ON public.quiz_attempts(user_id, quiz_id);

-- Bookmarks
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_book ON public.bookmarks(user_id, book_id);

-- Notes
CREATE INDEX IF NOT EXISTS idx_notes_user_book ON public.notes(user_id, book_id);
CREATE INDEX IF NOT EXISTS idx_notes_chapter ON public.notes(chapter_id);

-- Learning Paths
CREATE INDEX IF NOT EXISTS idx_learning_path_books_path ON public.learning_path_books(path_id);
CREATE INDEX IF NOT EXISTS idx_learning_path_books_book ON public.learning_path_books(book_id);
CREATE INDEX IF NOT EXISTS idx_learning_path_sections_path_id ON public.learning_path_sections(path_id);
