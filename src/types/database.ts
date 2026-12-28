export const PROJECT_ID = 'GP-MH-THN-BHW-GUNDAVALI-001' as const;
export const STORAGE_BUCKET = 'gp-gundavali-media' as const;

export type Language = 'en' | 'mr';
export type FontScale = 'normal' | 'large' | 'xlarge';

export type PageSlug =
  | 'about'
  | 'village-profile'
  | 'wards'
  | 'elected-members'
  | 'staff'
  | 'notices'
  | 'development-works'
  | 'contact';

export type GalleryCategory =
  | 'general'
  | 'village'
  | 'gram_sabha'
  | 'development'
  | 'events'
  | 'office';

export type NoticeCategory =
  | 'announcement'
  | 'gram_sabha'
  | 'circular'
  | 'public_notice';

export type WorkStatus = 'planned' | 'ongoing' | 'completed';

export type AdminRole = 'super_admin' | 'gp_admin' | 'editor';

export interface AdminUser {
  user_id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
}

export interface FacilityItem {
  label_en: string;
  label_mr: string;
  value_en: string;
  value_mr: string;
}

export interface SiteSettings {
  id: number;
  project_id: string;
  gp_name_en: string;
  gp_name_mr: string | null;
  taluka: string;
  district: string;
  state: string;
  establishment_date: string | null;
  lgd_code: string | null;
  census_code: string | null;
  pin_code: string | null;
  existing_website_url: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  about_summary_en: string | null;
  about_summary_mr: string | null;
  history_en: string | null;
  history_mr: string | null;
  vision_en: string | null;
  vision_mr: string | null;
  mission_en: string | null;
  mission_mr: string | null;
  sarpanch_message_en: string | null;
  sarpanch_message_mr: string | null;
  area_sq_km: number | null;
  population_total: number | null;
  population_male: number | null;
  population_female: number | null;
  households_count: number | null;
  literacy_rate: number | null;
  profile_source_en: string | null;
  profile_source_mr: string | null;
  facilities_json: FacilityItem[];
  office_address_en: string | null;
  office_address_mr: string | null;
  office_hours_en: string | null;
  office_hours_mr: string | null;
  phone_primary: string | null;
  phone_secondary: string | null;
  official_email: string | null;
  map_url: string | null;
  facebook_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  updated_at?: string;
}

export interface Ward {
  id: string;
  project_id: string;
  ward_number: number;
  name_en: string;
  name_mr: string | null;
  population: number | null;
  area_description_en: string | null;
  area_description_mr: string | null;
  reservation_category_en: string | null;
  reservation_category_mr: string | null;
  seats_count: number | null;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ElectedMember {
  id: string;
  project_id: string;
  name_en: string;
  name_mr: string | null;
  designation_en: string;
  designation_mr: string | null;
  ward_number: number | null;
  tenure_from: string | null;
  tenure_to: string | null;
  phone: string | null;
  email: string | null;
  photo_url: string | null;
  photo_storage_path: string | null;
  is_leadership: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface StaffEmployee {
  id: string;
  project_id: string;
  name_en: string;
  name_mr: string | null;
  designation_en: string;
  designation_mr: string | null;
  department_en: string | null;
  department_mr: string | null;
  phone: string | null;
  email: string | null;
  office_timing_en: string | null;
  office_timing_mr: string | null;
  photo_url: string | null;
  photo_storage_path: string | null;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface GalleryPhoto {
  id: string;
  project_id: string;
  title_en: string;
  title_mr: string | null;
  category: GalleryCategory;
  description_en: string | null;
  description_mr: string | null;
  image_url: string;
  storage_path: string | null;
  taken_date: string | null;
  is_featured: boolean;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Notice {
  id: string;
  project_id: string;
  title_en: string;
  title_mr: string | null;
  category: NoticeCategory;
  summary_en: string | null;
  summary_mr: string | null;
  notice_date: string;
  valid_until: string | null;
  pdf_url: string | null;
  pdf_storage_path: string | null;
  pdf_filename: string | null;
  is_featured: boolean;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface DevelopmentWork {
  id: string;
  project_id: string;
  title_en: string;
  title_mr: string | null;
  category_en: string | null;
  category_mr: string | null;
  ward_number: number | null;
  status: WorkStatus;
  sanctioned_year: number | null;
  implementing_agency_en: string | null;
  implementing_agency_mr: string | null;
  description_en: string | null;
  description_mr: string | null;
  before_photo_url: string | null;
  after_photo_url: string | null;
  pdf_url: string | null;
  pdf_storage_path: string | null;
  pdf_filename: string | null;
  sort_order: number;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PageDocument {
  id: string;
  project_id: string;
  page_slug: PageSlug;
  title_en: string;
  title_mr: string | null;
  document_date: string | null;
  pdf_url: string;
  storage_path: string | null;
  filename: string | null;
  file_size_bytes: number | null;
  published: boolean;
  created_at?: string;
  updated_at?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  project_id: PROJECT_ID,
  gp_name_en: 'Gundavali',
  gp_name_mr: null,
  taluka: 'Bhiwandi',
  district: 'Thane',
  state: 'Maharashtra',
  establishment_date: null,
  lgd_code: null,
  census_code: null,
  pin_code: null,
  existing_website_url: null,
  logo_url: null,
  hero_image_url: null,
  about_summary_en: null,
  about_summary_mr: null,
  history_en: null,
  history_mr: null,
  vision_en: null,
  vision_mr: null,
  mission_en: null,
  mission_mr: null,
  sarpanch_message_en: null,
  sarpanch_message_mr: null,
  area_sq_km: null,
  population_total: null,
  population_male: null,
  population_female: null,
  households_count: null,
  literacy_rate: null,
  profile_source_en: null,
  profile_source_mr: null,
  facilities_json: [],
  office_address_en: null,
  office_address_mr: null,
  office_hours_en: null,
  office_hours_mr: null,
  phone_primary: null,
  phone_secondary: null,
  official_email: null,
  map_url: null,
  facebook_url: null,
  twitter_url: null,
  instagram_url: null,
  youtube_url: null,
};
