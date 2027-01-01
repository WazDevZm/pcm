-- CBU SDA PCM: full database setup (web + mobile share this backend)
-- Paste into Supabase → SQL Editor → New query → Run. For a NEW, empty project only.
-- Generated from schema.sql + migrations/002–004 + seed-bands.sql + migrations/006–012 — edit those files, not this one.


-- ════════════════ schema.sql ════════════════

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  role VARCHAR DEFAULT 'student' CHECK (role IN ('student', 'leader', 'admin')),
  phone VARCHAR,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Posts table (for news/blog/testimonies)
CREATE TABLE public.posts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR NOT NULL,
  content TEXT NOT NULL,
  excerpt VARCHAR NOT NULL,
  author_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  category VARCHAR NOT NULL CHECK (category IN ('testimony', 'news', 'announcement', 'ministry')),
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  image_url VARCHAR,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Events table
CREATE TABLE public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  end_date TIMESTAMP WITH TIME ZONE,
  location VARCHAR NOT NULL,
  max_attendees INTEGER,
  current_attendees INTEGER DEFAULT 0,
  category VARCHAR NOT NULL CHECK (category IN ('worship', 'outreach', 'study', 'fellowship', 'special')),
  image_url VARCHAR,
  created_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Committees table
CREATE TABLE public.committees (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT NOT NULL,
  focus_area VARCHAR NOT NULL,
  meeting_time VARCHAR NOT NULL,
  meeting_location VARCHAR NOT NULL,
  leader_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  activities TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Prayer requests table
CREATE TABLE public.prayer_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  request TEXT NOT NULL,
  requester_name VARCHAR,
  requester_email VARCHAR,
  is_anonymous BOOLEAN DEFAULT FALSE,
  status VARCHAR DEFAULT 'active' CHECK (status IN ('active', 'answered', 'archived')),
  category VARCHAR NOT NULL CHECK (category IN ('personal', 'family', 'health', 'academic', 'ministry')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Gallery items table
CREATE TABLE public.gallery_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR NOT NULL,
  description TEXT,
  image_url VARCHAR NOT NULL,
  category VARCHAR NOT NULL CHECK (category IN ('worship', 'events', 'outreach', 'fellowship', 'baptisms')),
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location VARCHAR NOT NULL,
  attendees INTEGER,
  uploaded_by UUID REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Resources table
CREATE TABLE public.resources (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR NOT NULL,
  description TEXT NOT NULL,
  type VARCHAR NOT NULL CHECK (type IN ('bible_study', 'sermon', 'devotional', 'manual')),
  category VARCHAR NOT NULL,
  file_url VARCHAR,
  download_url VARCHAR,
  duration VARCHAR,
  lessons INTEGER,
  level VARCHAR DEFAULT 'beginner' CHECK (level IN ('beginner', 'intermediate', 'advanced')),
  author VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Volunteers table
CREATE TABLE public.volunteers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  committee_id UUID REFERENCES public.committees(id) ON DELETE CASCADE,
  role VARCHAR NOT NULL,
  skills TEXT[] DEFAULT '{}',
  availability VARCHAR NOT NULL,
  commitment_hours INTEGER NOT NULL,
  status VARCHAR DEFAULT 'pending' CHECK (status IN ('active', 'inactive', 'pending')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Counseling requests table
CREATE TABLE public.counseling_requests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  name VARCHAR NOT NULL,
  email VARCHAR NOT NULL,
  phone VARCHAR,
  service_type VARCHAR NOT NULL CHECK (service_type IN ('personal', 'relationship', 'academic', 'crisis')),
  preferred_counselor VARCHAR,
  message TEXT NOT NULL,
  status VARCHAR DEFAULT 'pending' CHECK (status IN ('pending', 'scheduled', 'completed')),
  appointment_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Donations table
CREATE TABLE public.donations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  donor_name VARCHAR,
  donor_email VARCHAR,
  amount DECIMAL(10,2) NOT NULL,
  type VARCHAR NOT NULL CHECK (type IN ('monthly', 'one_time', 'event_sponsorship', 'student_support')),
  purpose VARCHAR NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  status VARCHAR DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Event attendees table (many-to-many)
CREATE TABLE public.event_attendees (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  registered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Committee members table (many-to-many)
CREATE TABLE public.committee_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  committee_id UUID REFERENCES public.committees(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  role VARCHAR DEFAULT 'member',
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(committee_id, user_id)
);

-- Create indexes for better performance
CREATE INDEX idx_posts_category ON public.posts(category);
CREATE INDEX idx_posts_published_at ON public.posts(published_at DESC);
CREATE INDEX idx_events_date ON public.events(date);
CREATE INDEX idx_events_category ON public.events(category);
CREATE INDEX idx_prayer_requests_status ON public.prayer_requests(status);
CREATE INDEX idx_gallery_items_category ON public.gallery_items(category);
CREATE INDEX idx_gallery_items_event_date ON public.gallery_items(event_date DESC);
CREATE INDEX idx_resources_type ON public.resources(type);
CREATE INDEX idx_volunteers_status ON public.volunteers(status);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.counseling_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users: Users can read all profiles, but only update their own
CREATE POLICY "Users can view all profiles" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- Posts: Everyone can read published posts, only authors and admins can modify
CREATE POLICY "Anyone can view published posts" ON public.posts FOR SELECT USING (true);
CREATE POLICY "Authors can manage their posts" ON public.posts FOR ALL USING (auth.uid() = author_id);
CREATE POLICY "Admins can manage all posts" ON public.posts FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Events: Everyone can read, leaders and admins can manage
CREATE POLICY "Anyone can view events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Leaders can manage events" ON public.events FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Committees: Everyone can read, leaders and admins can manage
CREATE POLICY "Anyone can view committees" ON public.committees FOR SELECT USING (true);
CREATE POLICY "Leaders can manage committees" ON public.committees FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Prayer requests: Everyone can read non-anonymous requests, anyone can insert
CREATE POLICY "Anyone can view non-anonymous prayer requests" ON public.prayer_requests FOR SELECT USING (
  NOT is_anonymous OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);
CREATE POLICY "Anyone can submit prayer requests" ON public.prayer_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Leaders can manage prayer requests" ON public.prayer_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Gallery: Everyone can read, authenticated users can upload, leaders can manage
CREATE POLICY "Anyone can view gallery" ON public.gallery_items FOR SELECT USING (true);
CREATE POLICY "Authenticated users can upload to gallery" ON public.gallery_items FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Users can manage their uploads" ON public.gallery_items FOR ALL USING (auth.uid() = uploaded_by);
CREATE POLICY "Leaders can manage all gallery items" ON public.gallery_items FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Resources: Everyone can read, leaders and admins can manage
CREATE POLICY "Anyone can view resources" ON public.resources FOR SELECT USING (true);
CREATE POLICY "Leaders can manage resources" ON public.resources FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Volunteers: Users can manage their own applications, leaders can view all
CREATE POLICY "Users can manage their volunteer applications" ON public.volunteers FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Leaders can view all volunteers" ON public.volunteers FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Counseling: Users can manage their own requests, counselors can view assigned
CREATE POLICY "Users can manage their counseling requests" ON public.counseling_requests FOR ALL USING (
  auth.uid() = user_id OR 
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);
CREATE POLICY "Anyone can submit counseling requests" ON public.counseling_requests FOR INSERT WITH CHECK (true);

-- Donations: Donors can view their own, admins can view all
CREATE POLICY "Anyone can make donations" ON public.donations FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view all donations" ON public.donations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

-- Event attendees: Users can manage their own registrations
CREATE POLICY "Users can manage their event registrations" ON public.event_attendees FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Anyone can view event attendees" ON public.event_attendees FOR SELECT USING (true);

-- Committee members: Users can view memberships, leaders can manage
CREATE POLICY "Anyone can view committee members" ON public.committee_members FOR SELECT USING (true);
CREATE POLICY "Users can join committees" ON public.committee_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Leaders can manage committee members" ON public.committee_members FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_posts_updated_at BEFORE UPDATE ON public.posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_committees_updated_at BEFORE UPDATE ON public.committees FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_prayer_requests_updated_at BEFORE UPDATE ON public.prayer_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resources_updated_at BEFORE UPDATE ON public.resources FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_volunteers_updated_at BEFORE UPDATE ON public.volunteers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_counseling_requests_updated_at BEFORE UPDATE ON public.counseling_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ════════════════ migrations/002_bands_extension.sql ════════════════

-- Bands & Committees extension for PCM

-- Extend committees with band page fields
ALTER TABLE public.committees
  ADD COLUMN IF NOT EXISTS slug VARCHAR UNIQUE,
  ADD COLUMN IF NOT EXISTS mission TEXT,
  ADD COLUMN IF NOT EXISTS responsibilities TEXT,
  ADD COLUMN IF NOT EXISTS how_to_join TEXT,
  ADD COLUMN IF NOT EXISTS important_info TEXT,
  ADD COLUMN IF NOT EXISTS hero_image_url VARCHAR,
  ADD COLUMN IF NOT EXISTS leader_name VARCHAR,
  ADD COLUMN IF NOT EXISTS leader_position VARCHAR,
  ADD COLUMN IF NOT EXISTS leader_tenure VARCHAR,
  ADD COLUMN IF NOT EXISTS leader_image_url VARCHAR,
  ADD COLUMN IF NOT EXISTS leader_email VARCHAR,
  ADD COLUMN IF NOT EXISTS leader_phone VARCHAR,
  ADD COLUMN IF NOT EXISTS is_band BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Link events to a specific band/committee
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS committee_id UUID REFERENCES public.committees(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_events_committee_id ON public.events(committee_id);
CREATE INDEX IF NOT EXISTS idx_committees_slug ON public.committees(slug);

-- Band announcements (weekly posts, meeting notes)
CREATE TABLE IF NOT EXISTS public.band_announcements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  committee_id UUID REFERENCES public.committees(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR NOT NULL,
  content TEXT NOT NULL,
  type VARCHAR DEFAULT 'announcement' CHECK (type IN ('announcement', 'meeting', 'update')),
  image_url VARCHAR,
  author_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  published_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_band_announcements_committee ON public.band_announcements(committee_id);
CREATE INDEX IF NOT EXISTS idx_band_announcements_published ON public.band_announcements(published_at DESC);

-- Per-band admin assignments (band leaders manage only their band)
CREATE TABLE IF NOT EXISTS public.band_admins (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  committee_id UUID REFERENCES public.committees(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(committee_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_band_admins_user ON public.band_admins(user_id);

-- Contact form submissions
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR NOT NULL,
  email VARCHAR NOT NULL,
  subject VARCHAR,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for new tables
ALTER TABLE public.band_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.band_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

-- Anyone can read band announcements
CREATE POLICY "Anyone can view band announcements" ON public.band_announcements
  FOR SELECT USING (true);

-- Band admins, committee leaders, and site admins can manage announcements
CREATE POLICY "Band admins can manage announcements" ON public.band_announcements
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (
      SELECT 1 FROM public.band_admins ba
      WHERE ba.user_id = auth.uid() AND ba.committee_id = band_announcements.committee_id
    )
    OR EXISTS (
      SELECT 1 FROM public.committees c
      WHERE c.id = band_announcements.committee_id AND c.leader_id = auth.uid()
    )
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'leader')
  );

CREATE POLICY "Anyone can view band admins" ON public.band_admins FOR SELECT USING (true);
CREATE POLICY "Admins manage band admins" ON public.band_admins FOR ALL USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Anyone can submit contact" ON public.contact_submissions FOR INSERT WITH CHECK (true);
CREATE POLICY "Leaders view contact submissions" ON public.contact_submissions FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('leader', 'admin'))
);

-- Band-specific committee update policy
CREATE POLICY "Band admins can update their committee" ON public.committees
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (
      SELECT 1 FROM public.band_admins ba
      WHERE ba.user_id = auth.uid() AND ba.committee_id = committees.id
    )
    OR leader_id = auth.uid()
  );

-- Band admins can manage events for their committee
CREATE POLICY "Band admins can manage committee events" ON public.events
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'leader')
    OR (
      committee_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.band_admins ba
        WHERE ba.user_id = auth.uid() AND ba.committee_id = events.committee_id
      )
    )
    OR (
      committee_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.committees c
        WHERE c.id = events.committee_id AND c.leader_id = auth.uid()
      )
    )
  );

CREATE TRIGGER update_band_announcements_updated_at
  BEFORE UPDATE ON public.band_announcements
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Event attendee increment RPC
CREATE OR REPLACE FUNCTION increment_event_attendees(event_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE public.events
  SET current_attendees = COALESCE(current_attendees, 0) + 1
  WHERE id = event_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Storage bucket for band/media images (run in Supabase dashboard or via API)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true);



-- ════════════════ migrations/003_mobile_app.sql ════════════════

-- CBU SDA PCM mobile app: sign-in profiles, security hardening, orders, storage
-- Run after schema.sql and 002_bands_extension.sql

-- ───────────────────────── Role helpers ─────────────────────────
-- SECURITY DEFINER so policies can check roles without recursing through users RLS
CREATE OR REPLACE FUNCTION public.current_role_name()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.users WHERE id = auth.uid()
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(public.current_role_name() = 'admin', false)
$$;

CREATE OR REPLACE FUNCTION public.is_leader()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(public.current_role_name() IN ('leader', 'admin'), false)
$$;

-- ───────────────────────── Profiles ─────────────────────────
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR;

-- Create a profile for every new auth user. Role is always 'student'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    coalesce(
      NEW.raw_user_meta_data ->> 'full_name',
      NEW.raw_user_meta_data ->> 'name',
      split_part(NEW.email, '@', 1)
    ),
    'student',
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill profiles for anyone who signed up before this migration
INSERT INTO public.users (id, email, name, role)
SELECT u.id, u.email, coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1)), 'student'
FROM auth.users u
WHERE NOT EXISTS (SELECT 1 FROM public.users p WHERE p.id = u.id);

-- Only admins may change roles. auth.uid() is NULL in the SQL editor, which lets you promote the first admin.
CREATE OR REPLACE FUNCTION public.guard_role_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can change roles';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_user_role ON public.users;
CREATE TRIGGER guard_user_role BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.guard_role_change();

DROP POLICY IF EXISTS "Users can view all profiles" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;
CREATE POLICY "View own profile, leaders view all" ON public.users
  FOR SELECT USING (auth.uid() = id OR public.is_leader());
CREATE POLICY "Update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins update any profile" ON public.users
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Insert own student profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id AND role = 'student');

-- ───────────────────────── Posts ─────────────────────────
-- Previously any signed-in user could publish; now leaders and admins only
DROP POLICY IF EXISTS "Authors can manage their posts" ON public.posts;
DROP POLICY IF EXISTS "Admins can manage all posts" ON public.posts;
CREATE POLICY "Leaders manage posts" ON public.posts
  FOR ALL USING (public.is_leader()) WITH CHECK (public.is_leader());

-- ───────────────────────── Prayer requests ─────────────────────────
ALTER TABLE public.prayer_requests ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.users(id) ON DELETE SET NULL;
-- Requests are private: only the requester and the prayer team (leaders) can read them
DROP POLICY IF EXISTS "Anyone can view non-anonymous prayer requests" ON public.prayer_requests;
DROP POLICY IF EXISTS "Anyone can submit prayer requests" ON public.prayer_requests;
CREATE POLICY "Requester or leaders view prayer requests" ON public.prayer_requests
  FOR SELECT USING ((user_id IS NOT NULL AND auth.uid() = user_id) OR public.is_leader());
CREATE POLICY "Anyone can submit prayer requests" ON public.prayer_requests
  FOR INSERT WITH CHECK (status = 'active' AND (user_id IS NULL OR auth.uid() = user_id));

-- ───────────────────────── Gallery ─────────────────────────
DROP POLICY IF EXISTS "Authenticated users can upload to gallery" ON public.gallery_items;
DROP POLICY IF EXISTS "Users can manage their uploads" ON public.gallery_items;

-- ───────────────────────── Volunteers ─────────────────────────
CREATE POLICY "Leaders update volunteers" ON public.volunteers
  FOR UPDATE USING (public.is_leader());

-- ───────────────────────── Counseling ─────────────────────────
DROP POLICY IF EXISTS "Anyone can submit counseling requests" ON public.counseling_requests;
CREATE POLICY "Anyone can submit counseling requests" ON public.counseling_requests
  FOR INSERT WITH CHECK (status = 'pending' AND (user_id IS NULL OR auth.uid() = user_id));

-- ───────────────────────── Donations (pledges) ─────────────────────────
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.users(id) ON DELETE SET NULL;
CREATE POLICY "Donors view own pledges" ON public.donations
  FOR SELECT USING (user_id IS NOT NULL AND auth.uid() = user_id);
CREATE POLICY "Admins update donations" ON public.donations
  FOR UPDATE USING (public.is_admin());

-- ───────────────────────── Events: attendee count via trigger ─────────────────────────
-- Replaces the client-callable increment RPC, which anyone could call repeatedly
CREATE OR REPLACE FUNCTION public.sync_event_attendees()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  target UUID := coalesce(NEW.event_id, OLD.event_id);
BEGIN
  UPDATE public.events
  SET current_attendees = (SELECT count(*) FROM public.event_attendees WHERE event_id = target)
  WHERE id = target;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS event_attendees_count ON public.event_attendees;
CREATE TRIGGER event_attendees_count
  AFTER INSERT OR DELETE ON public.event_attendees
  FOR EACH ROW EXECUTE FUNCTION public.sync_event_attendees();

REVOKE EXECUTE ON FUNCTION public.increment_event_attendees(UUID) FROM anon, authenticated;

-- Attendee lists are visible to the attendee and leaders only
DROP POLICY IF EXISTS "Anyone can view event attendees" ON public.event_attendees;
CREATE POLICY "Own registrations or leaders" ON public.event_attendees
  FOR SELECT USING (auth.uid() = user_id OR public.is_leader());

-- ───────────────────────── Band membership ─────────────────────────
DROP POLICY IF EXISTS "Anyone can view committee members" ON public.committee_members;
CREATE POLICY "Members see own membership, leaders see all" ON public.committee_members
  FOR SELECT USING (auth.uid() = user_id OR public.is_leader());
CREATE POLICY "Members can leave" ON public.committee_members
  FOR DELETE USING (auth.uid() = user_id);

-- Public member counts per band without exposing who the members are
CREATE OR REPLACE FUNCTION public.band_member_count(band UUID)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*)::int FROM public.committee_members WHERE committee_id = band
$$;

-- ───────────────────────── Contact messages ─────────────────────────
CREATE POLICY "Admins delete contact submissions" ON public.contact_submissions
  FOR DELETE USING (public.is_admin());

-- ───────────────────────── Merch orders ─────────────────────────
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  reference VARCHAR UNIQUE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  customer_name VARCHAR NOT NULL,
  customer_email VARCHAR NOT NULL,
  customer_phone VARCHAR NOT NULL,
  pickup_note TEXT,
  items JSONB NOT NULL,
  total_zmw NUMERIC(10,2) NOT NULL CHECK (total_zmw >= 0),
  status VARCHAR NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'confirmed', 'ready', 'collected', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON public.orders(created_at DESC);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members place their own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'pending');
CREATE POLICY "Members view own orders, leaders view all" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_leader());
CREATE POLICY "Leaders update orders" ON public.orders
  FOR UPDATE USING (public.is_leader());

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ───────────────────────── Storage: public "media" bucket ─────────────────────────
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read media" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');
CREATE POLICY "Leaders upload media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND public.is_leader());
CREATE POLICY "Leaders delete media" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'media' AND public.is_leader());



-- ════════════════ migrations/004_band_admin_access.sql ════════════════

-- Band admin access for the CBU SDA PCM app
-- Run after 003_mobile_app.sql
-- Band admins and band leaders (who may be students) can see and remove the members of the bands they manage.

CREATE OR REPLACE FUNCTION public.manages_band(band UUID)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_admin()
    OR EXISTS (SELECT 1 FROM public.band_admins WHERE committee_id = band AND user_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.committees WHERE id = band AND leader_id = auth.uid())
$$;

DROP POLICY IF EXISTS "Band managers see their members" ON public.committee_members;
CREATE POLICY "Band managers see their members" ON public.committee_members
  FOR SELECT USING (public.manages_band(committee_id));

DROP POLICY IF EXISTS "Band managers remove members" ON public.committee_members;
CREATE POLICY "Band managers remove members" ON public.committee_members
  FOR DELETE USING (public.manages_band(committee_id));

-- Names and emails of their band's members only.
-- SECURITY DEFINER so this check doesn't read committee_members through RLS (which would loop back to users).
CREATE OR REPLACE FUNCTION public.manages_member(member UUID)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.committee_members cm
    WHERE cm.user_id = member AND public.manages_band(cm.committee_id)
  )
$$;

DROP POLICY IF EXISTS "Band managers see member profiles" ON public.users;
CREATE POLICY "Band managers see member profiles" ON public.users
  FOR SELECT USING (public.manages_member(id));

-- schema.sql's leader policy reads public.users through RLS; use the helper instead
DROP POLICY IF EXISTS "Leaders can manage committee members" ON public.committee_members;
CREATE POLICY "Leaders can manage committee members" ON public.committee_members
  FOR ALL USING (public.is_leader()) WITH CHECK (public.is_leader());



-- ════════════════ seed-bands.sql ════════════════

-- Seed the five ministry bands (run after 002_bands_extension.sql)

INSERT INTO public.committees (
  name, slug, description, focus_area, meeting_time, meeting_location,
  mission, responsibilities, how_to_join, important_info,
  leader_name, leader_position, leader_tenure,
  leader_email, leader_phone, leader_image_url,
  is_band, sort_order, activities, hero_image_url
) VALUES
(
  'Bible Study Band', 'bible-study-band',
  'The Bible Study Band leads weekly Scripture studies, discipleship groups, and topical studies.',
  'Biblical Education & Spiritual Growth', 'Wednesdays, 7:00 PM', 'Ministry Center – Room A',
  'To nurture a deep love for God''s Word and equip students to study Scripture faithfully.',
  'Plan and facilitate weekly studies, prepare discussion guides, and mentor new study leaders.',
  'Attend any Wednesday Bible study or speak with the band leader after Sabbath worship.',
  'Bring your Bible and a notebook. Study outlines are shared each week.',
  'Coordinator TBD', 'Bible Study Band Leader', 'Academic Year 2025–2026',
  NULL, NULL, NULL,
  true, 1,
  ARRAY['Weekly Bible studies', 'Topical series', 'Scripture memorization', 'Small group discipleship'], 'local:kcm_0729'
),
(
  'Publicity Committee', 'publicity-committee',
  'The Publicity Committee communicates ministry news across campus through digital and print media.',
  'Communications & Outreach', 'Thursdays, 5:30 PM', 'Media Room',
  'To proclaim Christ and our ministry events clearly, creatively, and consistently.',
  'Design promotional materials, manage social channels, and coordinate cross-promotion.',
  'Come to Thursday meetings with ideas or skills in design, writing, or photography.',
  'Submit event promo requests at least one week before your event date.',
  'Coordinator TBD', 'Publicity Committee Chair', 'Academic Year 2025–2026',
  NULL, NULL, NULL,
  true, 2,
  ARRAY['Social media', 'Flyers & posters', 'Photography', 'Website updates'], 'local:kcm_0681'
),
(
  'Welfare Band', 'welfare-band',
  'The Welfare Band cares for students'' practical and emotional needs through visitation and care packages.',
  'Pastoral Care & Student Support', 'Sundays, 1:00 PM', 'Fellowship Hall',
  'To reflect Christ''s compassion by meeting tangible needs and walking alongside students.',
  'Coordinate welfare visits, manage care fund requests, and organize care packages.',
  'Speak with the welfare leader after Sabbath service or message us on our website.',
  'Welfare needs can be submitted confidentially through the prayer request page on our website.',
  'Coordinator TBD', 'Welfare Band Leader', 'Academic Year 2025–2026',
  NULL, NULL, NULL,
  true, 3,
  ARRAY['Hospital visits', 'Care packages', 'Meal support', 'Crisis response'], 'local:kcm_0741'
),
(
  'Health Band', 'health-band',
  'The Health Band promotes wholistic health through seminars, lifestyle education, and wellness activities.',
  'Health Ministry & Wellness', 'Tuesdays, 6:00 PM', 'Wellness Room',
  'To teach biblical principles of health and empower students to honor God with their bodies.',
  'Plan health seminars, partner with professionals, and promote NEWSTART principles.',
  'Attend a Tuesday meeting or volunteer for our next health expo.',
  'Our annual Health Expo is held each spring—watch announcements for dates.',
  'Coordinator TBD', 'Health Band Leader', 'Academic Year 2025–2026',
  NULL, NULL, NULL,
  true, 4,
  ARRAY['Health expos', 'Cooking demos', 'Fitness walks', 'Mental health workshops'], 'local:kcm_0669'
),
(
  'Witnessing Band', 'witnessing-band',
  'The Witnessing Band equips students to share their faith on campus through outreach and literature.',
  'Evangelism & Soul Winning', 'Fridays, 6:00 PM', 'Ministry Center',
  'To fulfill the Great Commission by training every member to share Christ with love and clarity.',
  'Organize weekly outreach, train members, coordinate literature, and follow up with interested students.',
  'Join Friday outreach nights—training is provided every week.',
  'Outreach materials are provided. Wear comfortable shoes and bring a friend!',
  'Coordinator TBD', 'Witnessing Band Leader', 'Academic Year 2025–2026',
  NULL, NULL, NULL,
  true, 5,
  ARRAY['Campus outreach', 'Literature evangelism', 'Bible mark studies', 'Mission trips'], 'local:kcm_0822'
)
ON CONFLICT (slug) DO NOTHING;

-- Bundled app photos for any band without a hero image
UPDATE public.committees SET hero_image_url = 'local:kcm_0549' WHERE is_band AND hero_image_url IS NULL;



-- ════════════════ migrations/006_leadership_and_publicity.sql ════════════════

-- Leadership offices, Publicity Committee content access, and new bands
-- Run after 005_fix_policy_recursion.sql. Safe to run more than once.

-- ───────────────────────── Leadership offices ─────────────────────────
-- Developer, Chairperson and Vice Chairperson are admins with a named office.
-- The app keeps working off `role`; the website shows each office its own panel.
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS office VARCHAR;
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_office_check;
ALTER TABLE public.users ADD CONSTRAINT users_office_check
  CHECK (office IS NULL OR office IN ('developer', 'chairperson', 'vice_chairperson', 'elder'));

-- Only admins may change roles or offices. auth.uid() is NULL in the SQL editor, which lets you set the first admin.
CREATE OR REPLACE FUNCTION public.guard_role_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.office IS DISTINCT FROM OLD.office)
     AND auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can change roles or offices';
  END IF;
  RETURN NEW;
END;
$$;

-- ───────────────────────── Publicity Committee ─────────────────────────
-- The Publicity Committee runs what the website and app show: posts, events, gallery, resources and media.
CREATE OR REPLACE FUNCTION public.is_publicity_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_leader()
    OR EXISTS (
      SELECT 1 FROM public.band_admins ba
      JOIN public.committees c ON c.id = ba.committee_id
      WHERE ba.user_id = auth.uid() AND c.slug = 'publicity-committee'
    )
    OR EXISTS (SELECT 1 FROM public.committees WHERE slug = 'publicity-committee' AND leader_id = auth.uid())
$$;

DROP POLICY IF EXISTS "Publicity manages posts" ON public.posts;
CREATE POLICY "Publicity manages posts" ON public.posts
  FOR ALL USING (public.is_publicity_admin()) WITH CHECK (public.is_publicity_admin());

DROP POLICY IF EXISTS "Publicity manages events" ON public.events;
CREATE POLICY "Publicity manages events" ON public.events
  FOR ALL USING (public.is_publicity_admin()) WITH CHECK (public.is_publicity_admin());

DROP POLICY IF EXISTS "Publicity manages gallery" ON public.gallery_items;
CREATE POLICY "Publicity manages gallery" ON public.gallery_items
  FOR ALL USING (public.is_publicity_admin()) WITH CHECK (public.is_publicity_admin());

DROP POLICY IF EXISTS "Publicity manages resources" ON public.resources;
CREATE POLICY "Publicity manages resources" ON public.resources
  FOR ALL USING (public.is_publicity_admin()) WITH CHECK (public.is_publicity_admin());

DROP POLICY IF EXISTS "Publicity uploads media" ON storage.objects;
CREATE POLICY "Publicity uploads media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND public.is_publicity_admin());
DROP POLICY IF EXISTS "Publicity deletes media" ON storage.objects;
CREATE POLICY "Publicity deletes media" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'media' AND public.is_publicity_admin());

-- Band managers upload their band's photos (announcements, band header)
DROP POLICY IF EXISTS "Band admins upload media" ON storage.objects;
CREATE POLICY "Band admins upload media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'media' AND EXISTS (SELECT 1 FROM public.band_admins WHERE user_id = auth.uid())
  );

-- ───────────────────────── New bands & committees ─────────────────────────
INSERT INTO public.committees (
  name, slug, description, focus_area, meeting_time, meeting_location,
  mission, responsibilities, how_to_join, important_info,
  leader_name, leader_position, leader_tenure,
  is_band, sort_order, activities, hero_image_url
) VALUES
(
  'Stu-MM', 'stu-mm',
  'Stu-MM, the Student Missionary Movement, trains and sends students to share Christ on campus and in the communities around it.',
  'Missions & Evangelism', 'Sundays, 2:00 PM', 'Ministry Center',
  'To raise a generation of students who live as missionaries wherever God places them.',
  'Plan mission trips and outreach weekends, train student missionaries and follow up new believers.',
  'Come to a Sunday meeting or talk to the Stu-MM leader after Sabbath worship.',
  NULL,
  'Coordinator TBD', 'Stu-MM Leader', 'Academic Year 2026–2027',
  true, 6, ARRAY['Mission trips', 'Community outreach', 'Missionary training', 'Follow-up visits'], 'local:kcm_0799'
),
(
  'Creativity & Arts Band', 'creativity-arts-band',
  'The Creativity & Arts Band uses music, drama, poetry and visual art to tell the gospel story in fresh ways.',
  'Music, Drama & Creative Arts', 'Fridays, 4:00 PM', 'Music Room',
  'To glorify God with every creative gift and bring the gospel to life on stage and screen.',
  'Prepare special music, skits and spoken word for worship and events, and design artwork for programs.',
  'Bring your gift, whether singing, acting, writing or drawing, to any Friday rehearsal.',
  NULL,
  'Coordinator TBD', 'Creativity & Arts Band Leader', 'Academic Year 2026–2027',
  true, 7, ARRAY['Special music', 'Drama & skits', 'Spoken word', 'Artwork & design'], 'local:kcm_0681'
),
(
  'Education Committee', 'education-committee',
  'The Education Committee supports students academically with study groups, tutoring and seminars on faith and learning.',
  'Academic Support & Mentorship', 'Tuesdays, 5:00 PM', 'Ministry Center – Room B',
  'To help every student excel in their studies as an act of worship.',
  'Run study groups and peer tutoring, organise academic seminars and connect students with mentors.',
  'Sign up for a study group or volunteer as a tutor at any Tuesday meeting.',
  NULL,
  'Coordinator TBD', 'Education Committee Chair', 'Academic Year 2026–2027',
  true, 8, ARRAY['Study groups', 'Peer tutoring', 'Academic seminars', 'Mentorship'], 'local:kcm_0729'
),
(
  'Catering Committee', 'catering-committee',
  'The Catering Committee prepares and serves meals for fellowship lunches, retreats and ministry events.',
  'Hospitality & Fellowship Meals', 'Thursdays, 4:00 PM', 'Fellowship Hall',
  'To show Christ''s love through the ministry of hospitality.',
  'Plan menus and budgets, prepare and serve food at events and keep the kitchen running smoothly.',
  'Join the team at a Thursday meeting. No cooking experience needed.',
  'Food requests for events should reach the committee at least one week ahead.',
  'Coordinator TBD', 'Catering Committee Chair', 'Academic Year 2026–2027',
  true, 9, ARRAY['Fellowship lunches', 'Event catering', 'Retreat meals', 'Menu planning'], 'local:kcm_0741'
)
ON CONFLICT (slug) DO NOTHING;


-- ════════════════ migrations/007_member_directory.sql ════════════════

-- Member registration and the member directory
-- Run after 006_leadership_and_publicity.sql. Safe to run more than once.

-- Kept apart from public.users because band heads can read their members' users rows;
-- room numbers and church details are for the member, leaders and admins only.
CREATE TABLE IF NOT EXISTS public.member_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  student_number VARCHAR(30) NOT NULL CHECK (length(trim(student_number)) >= 4),
  gender VARCHAR NOT NULL CHECK (gender IN ('female', 'male')),
  school VARCHAR(120) NOT NULL CHECK (length(trim(school)) > 0),
  programme VARCHAR(160) NOT NULL CHECK (length(trim(programme)) > 0),
  year_of_study SMALLINT NOT NULL CHECK (year_of_study BETWEEN 1 AND 5),
  residence_type VARCHAR NOT NULL CHECK (residence_type IN ('campus', 'boarding_house', 'home')),
  residence_name VARCHAR(120),
  room_number VARCHAR(30),
  church_status VARCHAR CHECK (church_status IN ('baptised', 'not_baptised', 'visitor')),
  home_church VARCHAR(120),
  band_interests TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS member_profiles_student_number_key
  ON public.member_profiles (lower(trim(student_number)));

ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.member_profiles FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_profiles TO authenticated;

DROP POLICY IF EXISTS "Members see their own details, leaders see all" ON public.member_profiles;
CREATE POLICY "Members see their own details, leaders see all" ON public.member_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_leader());
DROP POLICY IF EXISTS "Members add their own details" ON public.member_profiles;
CREATE POLICY "Members add their own details" ON public.member_profiles
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Members update their own details" ON public.member_profiles;
CREATE POLICY "Members update their own details" ON public.member_profiles
  FOR UPDATE TO authenticated USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());
DROP POLICY IF EXISTS "Admins remove member details" ON public.member_profiles;
CREATE POLICY "Admins remove member details" ON public.member_profiles
  FOR DELETE TO authenticated USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.touch_member_profile()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS member_profiles_touch ON public.member_profiles;
CREATE TRIGGER member_profiles_touch BEFORE UPDATE ON public.member_profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_member_profile();

-- New accounts: profile row as before, plus the details from the website's registration form.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  m jsonb := NEW.raw_user_meta_data -> 'member';
BEGIN
  INSERT INTO public.users (id, email, name, role, phone, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    coalesce(
      NEW.raw_user_meta_data ->> 'full_name',
      NEW.raw_user_meta_data ->> 'name',
      split_part(NEW.email, '@', 1)
    ),
    'student',
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  IF jsonb_typeof(m) = 'object' THEN
    -- Bad or duplicate details must not block the account; the dashboard asks for them again
    BEGIN
      INSERT INTO public.member_profiles (
        user_id, student_number, gender, school, programme, year_of_study,
        residence_type, residence_name, room_number, church_status, home_church, band_interests
      ) VALUES (
        NEW.id, m ->> 'student_number', m ->> 'gender', m ->> 'school', m ->> 'programme', (m ->> 'year_of_study')::smallint,
        m ->> 'residence_type', m ->> 'residence_name', m ->> 'room_number', m ->> 'church_status', m ->> 'home_church',
        ARRAY(SELECT jsonb_array_elements_text(coalesce(m -> 'band_interests', '[]'::jsonb)))
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Member details not saved for %: %', NEW.id, SQLERRM;
    END;
  END IF;
  RETURN NEW;
END;
$$;


-- ════════════════ migrations/008_merch_store.sql ════════════════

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


-- ════════════════ migrations/009_api_access.sql ════════════════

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


-- ════════════════ migrations/010_merch_calls.sql ════════════════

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


-- ════════════════ migrations/011_member_photos.sql ════════════════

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


-- ════════════════ migrations/012_music_committee.sql ════════════════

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

-- ════════════════ migrations/013_elder_office.sql ════════════════

-- PCM Elder: an admin office whose home page is the reports dashboard
-- Run after 012_music_committee.sql. Safe to run more than once.

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_office_check;
ALTER TABLE public.users ADD CONSTRAINT users_office_check
  CHECK (office IS NULL OR office IN ('developer', 'chairperson', 'vice_chairperson', 'elder'));
