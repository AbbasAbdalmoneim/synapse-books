-- Allow the community notification types the backend already sends.
-- Without this, upvote / comment / save notifications fail with
-- "violates check constraint notifications_type_check".
-- Safe to run more than once.
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check check (type in (
  'welcome', 'level_up', 'achievement', 'streak',
  'reading_reminder', 'book_completed', 'book_first',
  'quest_alert', 'quest_completed', 'daily_message',
  'post_upvote', 'new_comment', 'post_saved'
));
