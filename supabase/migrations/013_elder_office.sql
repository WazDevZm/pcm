-- PCM Elder: an admin office whose home page is the reports dashboard
-- Run after 012_music_committee.sql. Safe to run more than once.

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_office_check;
ALTER TABLE public.users ADD CONSTRAINT users_office_check
  CHECK (office IS NULL OR office IN ('developer', 'chairperson', 'vice_chairperson', 'elder'));
