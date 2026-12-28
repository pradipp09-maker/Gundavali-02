-- Verified official seed data for Gundavali Gram Panchayat
-- Project ID: GP-MH-THN-BHW-GUNDAVALI-001
-- Run AFTER supabase/schema.sql (safe to re-run; updates existing site_settings & wards).

-- Ensure optional columns exist on upgraded schemas
alter table public.site_settings add column if not exists establishment_date text;
alter table public.site_settings add column if not exists facebook_url text;
alter table public.site_settings add column if not exists twitter_url text;
alter table public.site_settings add column if not exists instagram_url text;
alter table public.site_settings add column if not exists youtube_url text;
alter table public.wards add column if not exists population int;

-- 1. Site Settings & Official Identity
update public.site_settings
set
  gp_name_en = 'Gundavali',
  gp_name_mr = 'गुंदवली',
  taluka = 'Bhiwandi',
  district = 'Thane',
  state = 'Maharashtra',
  establishment_date = '01.04.1977',
  pin_code = '421302',
  logo_url = '/assets/aistudio/gundavali_logo_wide.png',
  population_total = 2926,
  profile_source_en = 'Provided official Gram Panchayat records (Ward totals: 871 + 1179 + 876 = 2926)',
  profile_source_mr = 'ग्रामपंचायतीने दिलेली अधिकृत माहिती (प्रभाग एकूण: ८७१ + ११७९ + ८७६ = २९२६)',
  office_address_en = 'Grampanchayat Gundavali, Nr. Krishna Complex, At Gundavali, Po. Kalher, Taluka Bhiwandi, Dist. Thane, PIN: 421302',
  office_address_mr = 'ग्रामपंचायत गुंदवली, कृष्णा कंपाऊंड जवळ, मु. गुंदवली, पो. काल्हेर, ता. भिवंडी, जि. ठाणे - ४२१३०२',
  phone_primary = '9881333970',
  official_email = 'grampanchayat.gundavali@gmail.com',
  facebook_url = 'https://www.facebook.com/grampanchayat.gundavali',
  twitter_url = 'https://x.com/GP_Gundavali',
  instagram_url = 'https://www.instagram.com/gpgundavali/',
  youtube_url = 'https://www.youtube.com/@grampanchayatgundavali6959'
where id = 1;

-- 2. Wards (871 + 1179 + 876 = 2926)
insert into public.wards (project_id, ward_number, name_en, name_mr, population, sort_order, published)
values
  ('GP-MH-THN-BHW-GUNDAVALI-001', 1, 'Ward No. 1', 'प्रभाग क्र. १', 871, 1, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 2, 'Ward No. 2', 'प्रभाग क्र. २', 1179, 2, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 3, 'Ward No. 3', 'प्रभाग क्र. ३', 876, 3, true)
on conflict (ward_number) do update set
  name_en = excluded.name_en,
  name_mr = excluded.name_mr,
  population = excluded.population,
  sort_order = excluded.sort_order,
  published = excluded.published;

-- 3. Prashasak (Leadership)
insert into public.elected_members (project_id, name_en, name_mr, designation_en, designation_mr, is_leadership, sort_order, published)
select 'GP-MH-THN-BHW-GUNDAVALI-001', 'Sankhe Madam', 'संखे मॅडम', 'Prashasak (Krushi Vibhag, Bhiwandi)', 'प्रशासक (कृषी विभाग, भिवंडी)', true, 1, true
where not exists (
  select 1 from public.elected_members where name_en = 'Sankhe Madam'
);

-- 4. Staff & Employees (Gram Sevak + Rows 1 to 20 from official image; Row 21 crossed out & excluded)
insert into public.staff_employees (project_id, name_en, name_mr, designation_en, designation_mr, department_en, department_mr, phone, email, sort_order, published)
select * from (values
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Kailas Lahu Patil', 'कैलास लहू पाटील', 'Grampanchayat Adhikari (Gram Sevak)', 'ग्रामपंचायत अधिकारी (ग्रामसेवक)', 'Administration', 'प्रशासन', '9881333970', 'grampanchayat.gundavali@gmail.com', 0, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Sudarshana Balwant Patil', 'सुदर्शना बळवंत पाटील', 'Senior Clerk', 'वरिष्ठ लिपिक', null, null, '9209691114', null, 1, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Bhavesh Ramdas Mhatre', 'भावेश रामदास म्हात्रे', 'Senior Clerk', 'वरिष्ठ लिपिक', null, null, '9168415443', null, 2, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Satish Yashwant Patil', 'सतिश यशवंत पाटील', 'Peon', 'शिपाई', null, null, '9209691333', null, 3, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Gulab Motiram Mhatre', 'गुलाब मोतीराम म्हात्रे', 'Water Supply Staff', 'पाणीपुरवठा कर्मचारी', null, null, '8308922348', null, 4, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Lakshmi Hausaram Mhatre', 'लक्ष्मी हौसाराम म्हात्रे', 'Peon', 'शिपाई', null, null, '8600564756', null, 5, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Kirtesh Kishor Patil', 'किर्तेश किशोर पाटील', 'Water Supply Staff', 'पाणीपुरवठा कर्मचारी', null, null, '7666521313', null, 6, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Sudhir Krishna Mhatre', 'सुधिर कृष्णा म्हात्रे', 'Computer Operator', 'संगणक चालक', null, null, '9029807575', null, 7, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Sandeep Jayhind Patil', 'संदीप जयहिंद पाटील', 'Electrician', 'इलेक्ट्रिशियन', null, null, '9226226947', null, 8, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Atul Ashok Mhatre', 'अतुल अशोक म्हात्रे', 'Peon', 'शिपाई', null, null, '9028626362', null, 9, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Amol Sakharam More', 'अमोल सखाराम मोरे', 'Sanitation Worker', 'सफाई कामगार', null, null, '7387594983', null, 10, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Sandesh Shankar Pawar', 'संदेश शंकर पवार', 'Driver', 'वाहनचालक', null, null, '9834835735', null, 11, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Kalpesh Ravindra Tathe', 'कल्पेश रवींद्र ताठे', 'Driver', 'वाहनचालक', null, null, '7972737246', null, 12, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Vilas Kisan Nikam', 'विलास किसन निकम', 'Sanitation Worker', 'सफाई कामगार', null, null, '8010969659', null, 13, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Daji Pithaji More', 'दाजी पिठाजी मोरे', 'Sanitation Worker', 'सफाई कामगार', null, null, '9673964792', null, 14, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Raghunath Tulshiram Mane', 'रघुनाथ तुळशीराम माने', 'Sanitation Worker', 'सफाई कामगार', null, null, '7709473045', null, 15, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Santosh Babu More', 'संतोष बाबू मोरे', 'Sanitation Worker', 'सफाई कामगार', null, null, '9130103059', null, 16, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Nimesh Ashok Shelar', 'निमेश अशोक शेलार', 'Sanitation Worker', 'सफाई कामगार', null, null, '9028256924', null, 17, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Suchit Chandrakant Gaikwad', 'सूचित चंद्रकांत गायकवाड', 'Sanitation Worker', 'सफाई कामगार', null, null, '8010964921', null, 18, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Anush Tulshiram Channe', 'अनुश तुळशीराम चन्ने', 'Sanitation Worker', 'सफाई कामगार', null, null, '7385634633', null, 19, true),
  ('GP-MH-THN-BHW-GUNDAVALI-001', 'Ritesh Sanjay Bhoir', 'रितेश संजय भोईर', 'Not specified in source list', 'पद नमूद नाही', null, null, '7066387171', null, 20, true)
) as v(project_id, name_en, name_mr, designation_en, designation_mr, department_en, department_mr, phone, email, sort_order, published)
where not exists (
  select 1 from public.staff_employees s where s.phone = v.phone
);

-- Reload Supabase PostgREST schema cache so new columns are available immediately
notify pgrst, 'reload schema';
