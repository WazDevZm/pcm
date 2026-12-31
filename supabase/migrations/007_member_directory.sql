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
