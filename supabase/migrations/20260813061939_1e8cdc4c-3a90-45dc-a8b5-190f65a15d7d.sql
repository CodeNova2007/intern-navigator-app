-- Roles ---------------------------------------------------------------------
CREATE TYPE public.app_role AS ENUM ('student', 'officer', 'company');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Self-service role claim. Officer requires the placement-cell access code.
CREATE OR REPLACE FUNCTION public.claim_role(_role public.app_role, _code text DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF _role = 'officer' AND COALESCE(_code, '') <> 'PLACEMENT2026' THEN
    RAISE EXCEPTION 'Invalid placement cell access code';
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (auth.uid(), _role)
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.claim_role(public.app_role, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.claim_role(public.app_role, text) TO authenticated;

-- Departments ---------------------------------------------------------------
CREATE TABLE public.departments (
  code text PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.departments TO authenticated;
GRANT ALL ON public.departments TO service_role;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Departments readable" ON public.departments
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Officers manage departments" ON public.departments
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'officer'))
  WITH CHECK (public.has_role(auth.uid(), 'officer'));

INSERT INTO public.departments (code, name) VALUES
  ('CSE', 'Computer Science and Engineering'),
  ('IT', 'Information Technology'),
  ('ECE', 'Electronics and Communication'),
  ('EEE', 'Electrical and Electronics'),
  ('MECH', 'Mechanical Engineering'),
  ('CIVIL', 'Civil Engineering');

-- Student placement profiles -------------------------------------------------
CREATE TABLE public.student_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  roll_no text,
  full_name text,
  phone text,
  department text REFERENCES public.departments(code),
  year integer,
  cgpa numeric(4,2),
  backlogs integer NOT NULL DEFAULT 0,
  skills text[] NOT NULL DEFAULT '{}',
  certifications text[] NOT NULL DEFAULT '{}',
  preferred_roles text[] NOT NULL DEFAULT '{}',
  resume_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.student_profiles TO authenticated;
GRANT ALL ON public.student_profiles TO service_role;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students manage own placement profile" ON public.student_profiles
  FOR ALL TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Officers manage all student profiles" ON public.student_profiles
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'officer'))
  WITH CHECK (public.has_role(auth.uid(), 'officer'));
CREATE TRIGGER student_profiles_updated_at BEFORE UPDATE ON public.student_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Companies ------------------------------------------------------------------
CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  industry text,
  website text,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;
GRANT ALL ON public.companies TO service_role;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Companies readable by signed in users" ON public.companies
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Officers manage companies" ON public.companies
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'officer'))
  WITH CHECK (public.has_role(auth.uid(), 'officer'));
CREATE POLICY "Recruiters manage own company" ON public.companies
  FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE TRIGGER companies_updated_at BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Job openings ---------------------------------------------------------------
CREATE TABLE public.job_openings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  role text NOT NULL,
  package_lpa numeric(6,2),
  min_cgpa numeric(4,2) NOT NULL DEFAULT 0,
  max_backlogs integer NOT NULL DEFAULT 0,
  eligible_departments text[] NOT NULL DEFAULT '{}',
  required_skills text[] NOT NULL DEFAULT '{}',
  vacancies integer NOT NULL DEFAULT 1,
  location text,
  description text,
  deadline date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_openings TO authenticated;
GRANT ALL ON public.job_openings TO service_role;
ALTER TABLE public.job_openings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Openings readable by signed in users" ON public.job_openings
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Officers manage openings" ON public.job_openings
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'officer'))
  WITH CHECK (public.has_role(auth.uid(), 'officer'));
CREATE POLICY "Recruiters manage own openings" ON public.job_openings
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.companies c WHERE c.id = company_id AND c.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.companies c WHERE c.id = company_id AND c.owner_id = auth.uid()));
CREATE TRIGGER job_openings_updated_at BEFORE UPDATE ON public.job_openings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Applications ---------------------------------------------------------------
CREATE TYPE public.application_status AS ENUM ('applied', 'shortlisted', 'interviewed', 'selected', 'rejected');

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opening_id uuid NOT NULL REFERENCES public.job_openings(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status public.application_status NOT NULL DEFAULT 'applied',
  interview_date timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (opening_id, student_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own applications" ON public.applications
  FOR SELECT TO authenticated USING (auth.uid() = student_id);
CREATE POLICY "Students create own applications" ON public.applications
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Students withdraw own applications" ON public.applications
  FOR DELETE TO authenticated USING (auth.uid() = student_id);
CREATE POLICY "Officers manage applications" ON public.applications
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'officer'))
  WITH CHECK (public.has_role(auth.uid(), 'officer'));
CREATE POLICY "Recruiters manage applications to own openings" ON public.applications
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.job_openings o JOIN public.companies c ON c.id = o.company_id
    WHERE o.id = opening_id AND c.owner_id = auth.uid()))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.job_openings o JOIN public.companies c ON c.id = o.company_id
    WHERE o.id = opening_id AND c.owner_id = auth.uid()));
CREATE TRIGGER applications_updated_at BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Sample data ----------------------------------------------------------------
INSERT INTO public.companies (id, name, industry, website, description) VALUES
  ('11111111-1111-4111-8111-111111111111', 'Infosys', 'IT Services', 'https://infosys.com', 'Global IT consulting and services company.'),
  ('22222222-2222-4222-8222-222222222222', 'TCS', 'IT Services', 'https://tcs.com', 'Largest Indian IT services employer.'),
  ('33333333-3333-4333-8333-333333333333', 'Zoho', 'Product Engineering', 'https://zoho.com', 'SaaS product company building business software.'),
  ('44444444-4444-4444-8444-444444444444', 'Bosch', 'Automotive & Electronics', 'https://bosch.com', 'Engineering and technology manufacturer.'),
  ('55555555-5555-4555-8555-555555555555', 'Freshworks', 'SaaS', 'https://freshworks.com', 'Customer engagement software product company.');

INSERT INTO public.job_openings (company_id, role, package_lpa, min_cgpa, max_backlogs, eligible_departments, required_skills, vacancies, location, description, deadline) VALUES
  ('11111111-1111-4111-8111-111111111111', 'Systems Engineer', 4.50, 6.50, 1, ARRAY['CSE','IT','ECE'], ARRAY['Python','SQL'], 40, 'Bengaluru', 'Entry level engineering role across delivery projects.', CURRENT_DATE + 30),
  ('22222222-2222-4222-8222-222222222222', 'Digital Cadre Developer', 7.00, 7.00, 0, ARRAY['CSE','IT'], ARRAY['Python','SQL','Django'], 25, 'Chennai', 'Digital hiring track for full stack developers.', CURRENT_DATE + 20),
  ('33333333-3333-4333-8333-333333333333', 'Member Technical Staff', 9.00, 7.50, 0, ARRAY['CSE','IT'], ARRAY['Java','SQL','JavaScript'], 15, 'Chennai', 'Product development on core Zoho applications.', CURRENT_DATE + 45),
  ('44444444-4444-4444-8444-444444444444', 'Embedded Software Intern', 5.00, 7.00, 0, ARRAY['ECE','EEE','MECH'], ARRAY['C','Embedded C'], 10, 'Coimbatore', 'Six month embedded systems internship.', CURRENT_DATE + 15),
  ('55555555-5555-4555-8555-555555555555', 'Data Analyst Intern', 6.00, 8.00, 0, ARRAY['CSE','IT','ECE'], ARRAY['Python','Pandas','SQL'], 8, 'Hyderabad', 'Analytics internship working with product usage data.', CURRENT_DATE + 25),
  ('11111111-1111-4111-8111-111111111111', 'Power Programmer', 9.50, 8.00, 0, ARRAY['CSE','IT'], ARRAY['Python','Algorithms','SQL'], 5, 'Remote', 'Elite programming track with higher package.', CURRENT_DATE + 40);