-- Member profile photos
-- Run after 010_merch_calls.sql. Safe to run more than once.
--
-- A private bucket: photos are only reachable through short-lived signed links, never a public address.
-- Each member keeps their photo in a folder named after their user id. Leaders can view, not change.
-- public.users.avatar_url holds the path inside the bucket.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatars', 'avatars', false, 1048576, ARRAY['image/jpeg'])
ON CONFLICT (id) DO UPDATE
  SET public = false, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Members upload own photo" ON storage.objects;
CREATE POLICY "Members upload own photo" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Members and leaders view photos" ON storage.objects;
CREATE POLICY "Members and leaders view photos" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'avatars' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_leader()));

DROP POLICY IF EXISTS "Members delete own photo" ON storage.objects;
CREATE POLICY "Members delete own photo" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
