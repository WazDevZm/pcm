-- Merch order calls: the Entrepreneurship Committee opens a call (e.g. "2027 PCM hoodie"),
-- people register their size, colour and quantity on the website, and the team orders from the totals.
-- Run after 009_api_access.sql. Safe to run more than once.

CREATE TABLE IF NOT EXISTS public.merch_calls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(120) NOT NULL CHECK (length(trim(title)) > 0),
  description VARCHAR(600) NOT NULL DEFAULT '',
  price_zmw NUMERIC(10,2) NOT NULL CHECK (price_zmw >= 0),
  image_url TEXT,
  sizes TEXT[] NOT NULL DEFAULT '{}',
  colors JSONB NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(colors) = 'array'),
  is_open BOOLEAN NOT NULL DEFAULT true,
  closes_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.merch_call_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  call_id UUID NOT NULL REFERENCES public.merch_calls(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  name VARCHAR(120) NOT NULL CHECK (length(trim(name)) > 1),
  phone VARCHAR(30) NOT NULL CHECK (length(regexp_replace(phone, '\D', '', 'g')) >= 9),
  size VARCHAR(20),
  color VARCHAR(40),
  quantity SMALLINT NOT NULL DEFAULT 1 CHECK (quantity BETWEEN 1 AND 20),
  note VARCHAR(300),
  unit_price_zmw NUMERIC(10,2) NOT NULL DEFAULT 0,
  status VARCHAR NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'collected', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS merch_call_orders_call_idx ON public.merch_call_orders (call_id, created_at);
CREATE INDEX IF NOT EXISTS merch_call_orders_user_idx ON public.merch_call_orders (user_id);

DROP TRIGGER IF EXISTS merch_calls_touch ON public.merch_calls;
CREATE TRIGGER merch_calls_touch BEFORE UPDATE ON public.merch_calls
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- The call decides the price and what can be chosen, never the visitor's browser
CREATE OR REPLACE FUNCTION public.check_merch_call_order()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  c public.merch_calls;
BEGIN
  SELECT * INTO c FROM public.merch_calls WHERE id = NEW.call_id;
  IF c.id IS NULL OR NOT c.is_open OR c.closes_at <= now() THEN
    RAISE EXCEPTION 'This order call is closed.';
  END IF;
  IF cardinality(c.sizes) = 0 THEN NEW.size := NULL;
  ELSIF NEW.size IS NULL OR NOT NEW.size = ANY (c.sizes) THEN RAISE EXCEPTION 'Choose one of the listed sizes.';
  END IF;
  IF jsonb_array_length(c.colors) = 0 THEN NEW.color := NULL;
  ELSIF NEW.color IS NULL OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(c.colors) x WHERE x ->> 'name' = NEW.color) THEN
    RAISE EXCEPTION 'Choose one of the listed colours.';
  END IF;
  NEW.user_id := auth.uid();
  NEW.unit_price_zmw := c.price_zmw;
  NEW.status := 'pending';
  NEW.created_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS merch_call_orders_check ON public.merch_call_orders;
CREATE TRIGGER merch_call_orders_check BEFORE INSERT ON public.merch_call_orders
  FOR EACH ROW EXECUTE FUNCTION public.check_merch_call_order();

ALTER TABLE public.merch_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merch_call_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.merch_calls, public.merch_call_orders FROM anon, authenticated;
GRANT SELECT ON public.merch_calls TO anon;
GRANT INSERT ON public.merch_call_orders TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.merch_calls, public.merch_call_orders TO authenticated;
GRANT ALL ON public.merch_calls, public.merch_call_orders TO service_role;

DROP POLICY IF EXISTS "Anyone sees order calls" ON public.merch_calls;
CREATE POLICY "Anyone sees order calls" ON public.merch_calls FOR SELECT USING (true);
DROP POLICY IF EXISTS "Store managers manage order calls" ON public.merch_calls;
CREATE POLICY "Store managers manage order calls" ON public.merch_calls
  FOR ALL TO authenticated USING (public.manages_store()) WITH CHECK (public.manages_store());

DROP POLICY IF EXISTS "Anyone can register for merch" ON public.merch_call_orders;
CREATE POLICY "Anyone can register for merch" ON public.merch_call_orders FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Own registrations or store managers" ON public.merch_call_orders;
CREATE POLICY "Own registrations or store managers" ON public.merch_call_orders
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.manages_store());
DROP POLICY IF EXISTS "Store managers update registrations" ON public.merch_call_orders;
CREATE POLICY "Store managers update registrations" ON public.merch_call_orders
  FOR UPDATE TO authenticated USING (public.manages_store()) WITH CHECK (public.manages_store());
DROP POLICY IF EXISTS "Store managers delete registrations" ON public.merch_call_orders;
CREATE POLICY "Store managers delete registrations" ON public.merch_call_orders
  FOR DELETE TO authenticated USING (public.manages_store());

NOTIFY pgrst, 'reload schema';
