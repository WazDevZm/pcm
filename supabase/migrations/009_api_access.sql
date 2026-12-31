-- Table access for the website and app
-- Run after 008_merch_store.sql. Safe to run more than once.
--
-- Newer Supabase projects no longer give the API roles access to new tables, so without this every
-- query fails with "permission denied". Row-level security still decides which rows each person sees.

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE TRUNCATE, TRIGGER, REFERENCES ON ALL TABLES IN SCHEMA public FROM authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;

-- Visitors who are not signed in: read public content, send the public forms
GRANT SELECT ON public.committees, public.band_announcements, public.band_admins, public.events,
  public.posts, public.gallery_items, public.resources, public.merch_products TO anon;
GRANT INSERT ON public.contact_submissions, public.prayer_requests, public.counseling_requests, public.donations TO anon;
-- The rules on the tables above look up roles in public.users. Row-level security shows visitors no rows from it.
GRANT SELECT (id, name, email, role) ON public.users TO anon;

NOTIFY pgrst, 'reload schema';
