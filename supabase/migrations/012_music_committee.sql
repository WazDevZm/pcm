-- Music Committee
-- Run after 011_member_photos.sql. Safe to run more than once: it never overwrites later edits.

INSERT INTO public.committees (
  name, slug, description, focus_area, meeting_time, meeting_location,
  mission, responsibilities, how_to_join,
  leader_name, leader_position, leader_tenure,
  is_band, sort_order, activities, hero_image_url
) VALUES (
  'Music Committee', 'music-committee',
  'The Music Committee leads singing in worship and helps students use their voices and instruments to praise God.',
  'Worship & Music Ministry', 'To be announced', 'To be announced',
  'To lead every student into heartfelt worship through music.',
  'Plan the music for Sabbath worship and events, run rehearsals, and train singers and instrumentalists.',
  'Choose “Join this band” on this page or talk to a PCM leader after Sabbath worship.',
  'Coordinator TBD', 'Music Committee Chair', 'Academic Year 2026–2027',
  true, 11, ARRAY['Praise & worship', 'Choir', 'Instrumentalists', 'Rehearsals'], 'local:kcm_0822'
) ON CONFLICT (slug) DO NOTHING;
