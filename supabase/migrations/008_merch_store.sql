-- Entrepreneurship Committee and the merch store it runs
-- Run after 007_member_directory.sql. Safe to run more than once.

INSERT INTO public.committees (
  name, slug, description, focus_area, meeting_time, meeting_location,
  mission, responsibilities, how_to_join,
  leader_name, leader_position, leader_tenure,
  is_band, sort_order, activities, hero_image_url
) VALUES (
  'Entrepreneurship Committee', 'entrepreneurship-committee',
  'The Entrepreneurship Committee runs the PCM merch store and helps students turn ideas and skills into small businesses.',
  'Business & Merch Store', 'To be announced', 'To be announced',
  'To use business skills to serve God, support the ministry and equip students for work.',
  'Choose, price and photograph merch, keep the online store up to date and hand over orders on campus.',
  'Choose “Join this band” on this page or talk to a PCM leader after Sabbath worship.',
  'Coordinator TBD', 'Entrepreneurship Committee Chair', 'Academic Year 2026–2027',
  true, 10, ARRAY['PCM merch store', 'Product design', 'Orders & collection', 'Student business ideas'], 'local:kcm_0549'
) ON CONFLICT (slug) DO NOTHING;

-- Leaders, admins and the committee's own heads
CREATE OR REPLACE FUNCTION public.manages_store()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_leader()
    OR EXISTS (
      SELECT 1 FROM public.band_admins ba
      JOIN public.committees c ON c.id = ba.committee_id
      WHERE ba.user_id = auth.uid() AND c.slug = 'entrepreneurship-committee'
    )
    OR EXISTS (SELECT 1 FROM public.committees WHERE slug = 'entrepreneurship-committee' AND leader_id = auth.uid())
$$;

-- ───────────────────────── Products ─────────────────────────
CREATE TABLE IF NOT EXISTS public.merch_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(120) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name VARCHAR(120) NOT NULL CHECK (length(trim(name)) > 0),
  description VARCHAR(300) NOT NULL DEFAULT '',
  long_description TEXT,
  category VARCHAR NOT NULL CHECK (category IN ('apparel', 'drinkware', 'stationery', 'accessories', 'bags', 'gifts')),
  price_zmw NUMERIC(10,2) NOT NULL CHECK (price_zmw >= 0),
  compare_at_price_zmw NUMERIC(10,2) CHECK (compare_at_price_zmw > price_zmw),
  images TEXT[] NOT NULL DEFAULT '{}',
  sizes TEXT[] NOT NULL DEFAULT '{}',
  colors JSONB NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(colors) = 'array'),
  badge VARCHAR(30),
  in_stock BOOLEAN NOT NULL DEFAULT true,
  featured BOOLEAN NOT NULL DEFAULT false,
  published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.merch_products ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.merch_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.merch_products TO authenticated;

DROP POLICY IF EXISTS "Anyone sees published products" ON public.merch_products;
CREATE POLICY "Anyone sees published products" ON public.merch_products
  FOR SELECT USING (published OR public.manages_store());
DROP POLICY IF EXISTS "Store managers manage products" ON public.merch_products;
CREATE POLICY "Store managers manage products" ON public.merch_products
  FOR ALL TO authenticated USING (public.manages_store()) WITH CHECK (public.manages_store());

DROP TRIGGER IF EXISTS merch_products_touch ON public.merch_products;
CREATE TRIGGER merch_products_touch BEFORE UPDATE ON public.merch_products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ───────────────────────── Orders and photos ─────────────────────────
DROP POLICY IF EXISTS "Store managers view orders" ON public.orders;
CREATE POLICY "Store managers view orders" ON public.orders
  FOR SELECT TO authenticated USING (public.manages_store());
DROP POLICY IF EXISTS "Store managers update orders" ON public.orders;
CREATE POLICY "Store managers update orders" ON public.orders
  FOR UPDATE TO authenticated USING (public.manages_store()) WITH CHECK (public.manages_store());

DROP POLICY IF EXISTS "Store managers upload product photos" ON storage.objects;
CREATE POLICY "Store managers upload product photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND name LIKE 'merch/%' AND public.manages_store());
DROP POLICY IF EXISTS "Store managers delete product photos" ON storage.objects;
CREATE POLICY "Store managers delete product photos" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'media' AND name LIKE 'merch/%' AND public.manages_store());

-- ───────────────────────── Starting catalogue ─────────────────────────
-- Added only while the table is empty, so running this again never brings back a deleted product.
INSERT INTO public.merch_products (
  slug, name, description, long_description, category, price_zmw, compare_at_price_zmw,
  images, sizes, colors, badge, in_stock, featured, sort_order
)
SELECT * FROM (VALUES
  ('pcm-classic-tee', 'PCM Classic T-Shirt', 'Soft cotton tee with embroidered PCM logo. Everyday campus wear.', 'Our ministry tee is made from breathable cotton with a durable PCM logo print. Perfect for Sabbath, Bible study, and casual campus days. Machine washable.', 'apparel', 250, 300, ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL'], '[{"id":"navy","name":"Navy Blue","hex":"#0f2d6e"},{"id":"white","name":"White","hex":"#f8fafc"},{"id":"black","name":"Black","hex":"#0B0F12"},{"id":"maroon","name":"Maroon","hex":"#7f1d1d"}]'::jsonb, 'New', true, true, 1),
  ('pcm-hoodie', 'PCM Hoodie', 'Fleece-lined hoodie with front logo and kangaroo pocket.', 'Stay warm on cool Kitwe evenings with our premium hoodie. Features ribbed cuffs, adjustable drawstring, and bold PCM branding.', 'apparel', 450, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['S', 'M', 'L', 'XL', 'XXL'], '[{"id":"navy","name":"Navy","hex":"#0f2d6e"},{"id":"black","name":"Black","hex":"#0B0F12"}]'::jsonb, NULL, true, true, 2),
  ('pcm-polo-shirt', 'PCM Polo Shirt', 'Smart polo for outreach events and formal ministry occasions.', NULL, 'apparel', 320, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1671438118097-479e63198629?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['XS', 'S', 'M', 'L', 'XL', 'XXL'], '[{"id":"navy","name":"Navy","hex":"#0f2d6e"},{"id":"white","name":"White","hex":"#f8fafc"}]'::jsonb, NULL, true, false, 3),
  ('pcm-cap', 'PCM Embroidered Cap', 'Adjustable cap with embroidered logo. One size.', NULL, 'apparel', 180, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['One Size'], '[{"id":"navy","name":"Navy","hex":"#0f2d6e"},{"id":"black","name":"Black","hex":"#0B0F12"}]'::jsonb, NULL, true, false, 4),
  ('pcm-crew-sweatshirt', 'PCM Crew Sweatshirt', 'Mid-weight crew neck sweatshirt for cool season ministry.', NULL, 'apparel', 380, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['S', 'M', 'L', 'XL', 'XXL'], '[]'::jsonb, NULL, true, false, 5),
  ('branded-water-bottle', 'Insulated Water Bottle', '750ml stainless bottle with PCM logo. Keeps drinks cold for hours.', NULL, 'drinkware', 145, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, true, 6),
  ('pcm-travel-mug', 'PCM Travel Mug', 'Ceramic-lined travel mug with spill-resistant lid.', NULL, 'drinkware', 165, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 7),
  ('canvas-tote-bag', 'Canvas Tote Bag', 'Heavy-duty tote for books, Bibles, and outreach materials.', NULL, 'bags', 150, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1544816155-12df9643f363?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, true, 8),
  ('drawstring-gym-bag', 'Drawstring Sport Bag', 'Lightweight bag for events, sports ministry, and giveaways.', NULL, 'bags', 95, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 9),
  ('branded-pen-set', 'Branded Pen Set (3-pack)', 'Smooth-writing ballpoints with PCM logo barrel.', NULL, 'stationery', 45, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 10),
  ('ministry-notebook', 'Ministry Notebook A5', 'Lined 160-page notebook with matte PCM cover.', NULL, 'stationery', 85, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 11),
  ('prayer-journal', 'Prayer & Study Journal', 'Guided sections for prayers, sermon notes, and reflections.', NULL, 'stationery', 120, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1517842645767-c639042777db?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 12),
  ('sticker-pack', 'PCM Sticker Pack', '12 vinyl stickers — logos, verses, and campus ministry themes.', NULL, 'gifts', 35, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1758548556741-3aafad028b25?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['One Size'], '[]'::jsonb, NULL, true, false, 13),
  ('silicone-wristbands', 'Silicone Wristbands (5-pack)', 'Embossed PCM motto wristbands for outreach tables.', NULL, 'accessories', 40, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1671580704761-0158e63e9a99?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 14),
  ('pcm-lanyard', 'PCM Lanyard + Card Holder', 'Breakaway lanyard with clear ID pouch. Event staff essential.', NULL, 'accessories', 55, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1783120947325-56ae2d32b98e?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 15),
  ('enamel-pin-badge', 'Enamel Pin Badge', 'Collectible enamel pin with PCM crest design.', NULL, 'gifts', 65, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1608147152875-b0eb0c53d491?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, true, false, 16),
  ('ministry-scarf', 'Ministry Scarf', 'Soft woven scarf with subtle PCM stripe. Limited winter stock.', NULL, 'apparel', 220, 280, ARRAY['https://images.unsplash.com/photo-1609803384069-19f3e5a70e75?w=1000&h=1000&fit=crop&q=75&fm=jpg'], ARRAY['One Size'], '[]'::jsonb, NULL, true, false, 17),
  ('branded-usb-drive', 'Branded USB Drive (32GB)', 'Pre-loaded with PCM resources, sermons folder, and event media kit.', NULL, 'gifts', 175, NULL::numeric, ARRAY['https://images.unsplash.com/photo-1551818014-7c8ace9c1b5c?w=1000&h=1000&fit=crop&q=75&fm=jpg'], '{}'::text[], '[]'::jsonb, NULL, false, false, 18)
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM public.merch_products);
