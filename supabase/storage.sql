-- Gundavali Gram Panchayat Website
-- Project ID: GP-MH-THN-BHW-GUNDAVALI-001
-- Isolated Supabase Storage Bucket & Policies
-- Run AFTER supabase/schema.sql

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gp-gundavali-media',
  'gp-gundavali-media',
  true,
  15728640, -- 15 MB max per file
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read strictly scoped to Gundavali folder prefix
drop policy if exists "Public reads Gundavali media" on storage.objects;
create policy "Public reads Gundavali media"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'gp-gundavali-media'
    and (storage.foldername(name))[1] = 'GP-MH-THN-BHW-GUNDAVALI-001'
  );

-- Active admins can upload strictly inside Gundavali folder prefix
drop policy if exists "Admins upload Gundavali media" on storage.objects;
create policy "Admins upload Gundavali media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'gp-gundavali-media'
    and public.is_active_admin()
    and (storage.foldername(name))[1] = 'GP-MH-THN-BHW-GUNDAVALI-001'
  );

-- Active admins can update strictly inside Gundavali folder prefix
drop policy if exists "Admins update Gundavali media" on storage.objects;
create policy "Admins update Gundavali media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'gp-gundavali-media'
    and public.is_active_admin()
    and (storage.foldername(name))[1] = 'GP-MH-THN-BHW-GUNDAVALI-001'
  );

-- Active admins can delete strictly inside Gundavali folder prefix
drop policy if exists "Admins delete Gundavali media" on storage.objects;
create policy "Admins delete Gundavali media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'gp-gundavali-media'
    and public.is_active_admin()
    and (storage.foldername(name))[1] = 'GP-MH-THN-BHW-GUNDAVALI-001'
  );
