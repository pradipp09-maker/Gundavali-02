-- Gundavali Gram Panchayat Website
-- Project ID: GP-MH-THN-BHW-GUNDAVALI-001
-- Strict Single-Client Isolated Database Schema (Supabase / PostgreSQL)
-- Approved Public Structure: Homepage + 9 Public Information Pages
-- Excluded Modules: Tax, Tender, Scheme Beneficiary, Budget, Certificate, Grievance

create extension if not exists "pgcrypto";

-- Helper: updated_at trigger
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Authorized Admin Users Table
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'gp_admin' check (role in ('super_admin', 'gp_admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Security definer helper to prevent recursive RLS lookup
create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and is_active = true
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and is_active = true
      and role = 'super_admin'
  );
$$;

drop policy if exists "Admins can view own record" on public.admin_users;
create policy "Admins can view own record"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid() or public.is_super_admin());

drop policy if exists "Super admins manage admin users" on public.admin_users;
create policy "Super admins manage admin users"
  on public.admin_users for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 2. Singleton Site Settings & Official Identity
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  gp_name_en text not null default 'Gundavali',
  gp_name_mr text,
  taluka text not null default 'Bhiwandi',
  district text not null default 'Thane',
  state text not null default 'Maharashtra',
  establishment_date text,
  lgd_code text,
  census_code text,
  pin_code text,
  existing_website_url text,
  logo_url text,
  hero_image_url text,
  about_summary_en text,
  about_summary_mr text,
  history_en text,
  history_mr text,
  vision_en text,
  vision_mr text,
  mission_en text,
  mission_mr text,
  sarpanch_message_en text,
  sarpanch_message_mr text,
  area_sq_km numeric(10, 2),
  population_total int,
  population_male int,
  population_female int,
  households_count int,
  literacy_rate numeric(5, 2),
  profile_source_en text,
  profile_source_mr text,
  facilities_json jsonb not null default '[]'::jsonb,
  office_address_en text,
  office_address_mr text,
  office_hours_en text,
  office_hours_mr text,
  phone_primary text,
  phone_secondary text,
  official_email text,
  map_url text,
  facebook_url text,
  twitter_url text,
  instagram_url text,
  youtube_url text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

insert into public.site_settings (id, project_id, gp_name_en, taluka, district, state)
values (1, 'GP-MH-THN-BHW-GUNDAVALI-001', 'Gundavali', 'Bhiwandi', 'Thane', 'Maharashtra')
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

-- 3. Wards
create table if not exists public.wards (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  ward_number int not null unique,
  name_en text not null,
  name_mr text,
  population int,
  area_description_en text,
  area_description_mr text,
  reservation_category_en text,
  reservation_category_mr text,
  seats_count int,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

alter table public.wards enable row level security;

drop policy if exists "Public reads published wards" on public.wards;
create policy "Public reads published wards"
  on public.wards for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage wards" on public.wards;
create policy "Admins manage wards"
  on public.wards for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_wards_updated_at on public.wards;
create trigger trg_wards_updated_at
  before update on public.wards
  for each row execute function public.handle_updated_at();

-- 4. Elected Members
create table if not exists public.elected_members (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  name_en text not null,
  name_mr text,
  designation_en text not null,
  designation_mr text,
  ward_number int,
  tenure_from date,
  tenure_to date,
  phone text,
  email text,
  photo_url text,
  photo_storage_path text,
  is_leadership boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

alter table public.elected_members enable row level security;

drop policy if exists "Public reads published elected members" on public.elected_members;
create policy "Public reads published elected members"
  on public.elected_members for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage elected members" on public.elected_members;
create policy "Admins manage elected members"
  on public.elected_members for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_elected_members_updated_at on public.elected_members;
create trigger trg_elected_members_updated_at
  before update on public.elected_members
  for each row execute function public.handle_updated_at();

-- 5. Staff and Employees
create table if not exists public.staff_employees (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  name_en text not null,
  name_mr text,
  designation_en text not null,
  designation_mr text,
  department_en text,
  department_mr text,
  phone text,
  email text,
  office_timing_en text,
  office_timing_mr text,
  photo_url text,
  photo_storage_path text,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

alter table public.staff_employees enable row level security;

drop policy if exists "Public reads published staff" on public.staff_employees;
create policy "Public reads published staff"
  on public.staff_employees for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage staff" on public.staff_employees;
create policy "Admins manage staff"
  on public.staff_employees for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_staff_updated_at on public.staff_employees;
create trigger trg_staff_updated_at
  before update on public.staff_employees
  for each row execute function public.handle_updated_at();

-- 6. Photo Gallery
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  title_en text not null,
  title_mr text,
  category text not null default 'general' check (category in ('general', 'village', 'gram_sabha', 'development', 'events', 'office')),
  description_en text,
  description_mr text,
  image_url text not null,
  storage_path text,
  taken_date date,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

create index if not exists idx_gallery_category on public.gallery_photos(category);
create index if not exists idx_gallery_published on public.gallery_photos(published, taken_date desc);

alter table public.gallery_photos enable row level security;

drop policy if exists "Public reads published gallery" on public.gallery_photos;
create policy "Public reads published gallery"
  on public.gallery_photos for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage gallery" on public.gallery_photos;
create policy "Admins manage gallery"
  on public.gallery_photos for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_gallery_updated_at on public.gallery_photos;
create trigger trg_gallery_updated_at
  before update on public.gallery_photos
  for each row execute function public.handle_updated_at();

-- 7. Notices and Announcements
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  title_en text not null,
  title_mr text,
  category text not null default 'announcement' check (category in ('announcement', 'gram_sabha', 'circular', 'public_notice')),
  summary_en text,
  summary_mr text,
  notice_date date not null default current_date,
  valid_until date,
  pdf_url text,
  pdf_storage_path text,
  pdf_filename text,
  is_featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

create index if not exists idx_notices_published on public.notices(published, notice_date desc);

alter table public.notices enable row level security;

drop policy if exists "Public reads published notices" on public.notices;
create policy "Public reads published notices"
  on public.notices for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage notices" on public.notices;
create policy "Admins manage notices"
  on public.notices for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_notices_updated_at on public.notices;
create trigger trg_notices_updated_at
  before update on public.notices
  for each row execute function public.handle_updated_at();

-- 8. Development Works (no Budget Management module)
create table if not exists public.development_works (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  title_en text not null,
  title_mr text,
  category_en text,
  category_mr text,
  ward_number int,
  status text not null default 'planned' check (status in ('planned', 'ongoing', 'completed')),
  sanctioned_year int,
  implementing_agency_en text,
  implementing_agency_mr text,
  description_en text,
  description_mr text,
  before_photo_url text,
  after_photo_url text,
  pdf_url text,
  pdf_storage_path text,
  pdf_filename text,
  sort_order int not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

create index if not exists idx_works_published on public.development_works(published, status);

alter table public.development_works enable row level security;

drop policy if exists "Public reads published works" on public.development_works;
create policy "Public reads published works"
  on public.development_works for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage works" on public.development_works;
create policy "Admins manage works"
  on public.development_works for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_works_updated_at on public.development_works;
create trigger trg_works_updated_at
  before update on public.development_works
  for each row execute function public.handle_updated_at();

-- 9. Official PDF Attachments (Displayed strictly inside their relevant pages)
create table if not exists public.page_documents (
  id uuid primary key default gen_random_uuid(),
  project_id text not null default 'GP-MH-THN-BHW-GUNDAVALI-001' check (project_id = 'GP-MH-THN-BHW-GUNDAVALI-001'),
  page_slug text not null check (page_slug in ('about', 'village-profile', 'wards', 'elected-members', 'staff', 'notices', 'development-works', 'contact')),
  title_en text not null,
  title_mr text,
  document_date date,
  pdf_url text not null,
  storage_path text,
  filename text,
  file_size_bytes bigint,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id)
);

create index if not exists idx_docs_page_slug on public.page_documents(page_slug, published);

alter table public.page_documents enable row level security;

drop policy if exists "Public reads published documents" on public.page_documents;
create policy "Public reads published documents"
  on public.page_documents for select
  to anon, authenticated
  using (published = true or public.is_active_admin());

drop policy if exists "Admins manage documents" on public.page_documents;
create policy "Admins manage documents"
  on public.page_documents for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin() and project_id = 'GP-MH-THN-BHW-GUNDAVALI-001');

drop trigger if exists trg_docs_updated_at on public.page_documents;
create trigger trg_docs_updated_at
  before update on public.page_documents
  for each row execute function public.handle_updated_at();

-- Initial Super Admin Setup Instruction (Run AFTER creating the user in Supabase Auth):
-- insert into public.admin_users (user_id, email, full_name, role, is_active)
-- values ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>', 'GP Admin', 'super_admin', true);
