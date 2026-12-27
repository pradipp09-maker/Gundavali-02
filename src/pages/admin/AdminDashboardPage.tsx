import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ExternalLink,
  FileText,
  Hammer,
  Images,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings,
  Trash2,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PROJECT_ID,
  STORAGE_BUCKET,
  type GalleryCategory,
  type NoticeCategory,
  type PageSlug,
  type SiteSettings,
  type WorkStatus,
} from '../../types/database';
import {
  GALLERY_CATEGORY_LABELS,
  NOTICE_CATEGORY_LABELS,
  PAGE_SLUG_LABELS,
  WORK_STATUS_LABELS,
  formatBytes,
  formatDate,
} from '../../lib/i18n';
import { safeUrl, supabase, uploadClientAsset } from '../../lib/supabase';
import { CivicEmblem } from '../../components/CivicEmblem';
import { BulkMediaUploader } from './BulkMediaUploader';

type AdminTab =
  | 'overview'
  | 'settings'
  | 'wards'
  | 'members'
  | 'staff'
  | 'gallery'
  | 'notices'
  | 'works'
  | 'documents';

const TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview & Audit', icon: LayoutDashboard },
  { id: 'settings', label: 'Identity & Profile', icon: Settings },
  { id: 'wards', label: 'Wards', icon: Building2 },
  { id: 'members', label: 'Elected Members', icon: Users },
  { id: 'staff', label: 'Staff', icon: UserCheck },
  { id: 'gallery', label: 'Gallery & Bulk Upload', icon: Images },
  { id: 'notices', label: 'Notices & PDFs', icon: Megaphone },
  { id: 'works', label: 'Development Works', icon: Hammer },
  { id: 'documents', label: 'Page PDF Documents', icon: FileText },
];

export function AdminDashboardPage() {
  const {
    isAdmin,
    authLoading,
    adminUser,
    signOut,
    settings,
    wards,
    members,
    staff,
    gallery,
    notices,
    works,
    documents,
    refreshData,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Ward form
  const [wardForm, setWardForm] = useState({
    ward_number: '',
    name_en: '',
    name_mr: '',
    area_description_en: '',
    area_description_mr: '',
    reservation_category_en: '',
    reservation_category_mr: '',
    seats_count: '',
    published: true,
  });

  // Member form
  const [memberForm, setMemberForm] = useState({
    name_en: '',
    name_mr: '',
    designation_en: '',
    designation_mr: '',
    ward_number: '',
    tenure_from: '',
    tenure_to: '',
    phone: '',
    email: '',
    is_leadership: false,
    published: true,
    photo_url: '',
    photo_storage_path: '',
  });

  // Staff form
  const [staffForm, setStaffForm] = useState({
    name_en: '',
    name_mr: '',
    designation_en: '',
    designation_mr: '',
    department_en: '',
    department_mr: '',
    phone: '',
    email: '',
    office_timing_en: '',
    office_timing_mr: '',
    published: true,
    photo_url: '',
    photo_storage_path: '',
  });

  // Notice form
  const [noticeForm, setNoticeForm] = useState({
    title_en: '',
    title_mr: '',
    category: 'announcement' as NoticeCategory,
    summary_en: '',
    summary_mr: '',
    notice_date: new Date().toISOString().slice(0, 10),
    valid_until: '',
    is_featured: false,
    published: true,
    pdf_url: '',
    pdf_storage_path: '',
    pdf_filename: '',
  });

  // Work form
  const [workForm, setWorkForm] = useState({
    title_en: '',
    title_mr: '',
    category_en: '',
    category_mr: '',
    ward_number: '',
    status: 'planned' as WorkStatus,
    sanctioned_year: '',
    implementing_agency_en: '',
    implementing_agency_mr: '',
    description_en: '',
    description_mr: '',
    before_photo_url: '',
    after_photo_url: '',
    pdf_url: '',
    pdf_storage_path: '',
    pdf_filename: '',
    published: true,
  });

  // Document form
  const [docForm, setDocForm] = useState({
    page_slug: 'about' as PageSlug,
    title_en: '',
    title_mr: '',
    document_date: new Date().toISOString().slice(0, 10),
    published: true,
    pdf_url: '',
    storage_path: '',
    filename: '',
    file_size_bytes: 0,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const notify = (kind: 'ok' | 'err', text: string) => {
    setStatusMsg({ kind, text });
  };

  const handleUploadSingle = async (
    folder: 'branding' | 'members' | 'staff' | 'notices' | 'works' | 'documents',
    file: File | undefined,
    onDone: (res: { publicUrl: string; storagePath: string; filename: string; size: number }) => void
  ) => {
    if (!file) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const { publicUrl, storagePath } = await uploadClientAsset({
        folder,
        file,
        originalName: file.name,
        compress: file.type.startsWith('image/'),
      });
      onDone({ publicUrl, storagePath, filename: file.name, size: file.size });
      notify('ok', `Uploaded ${file.name} securely.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setStatusMsg(null);
    const { error } = await supabase
      .from('site_settings')
      .update({
        gp_name_en: settingsForm.gp_name_en.trim() || 'Gundavali',
        gp_name_mr: settingsForm.gp_name_mr?.trim() || null,
        lgd_code: settingsForm.lgd_code?.trim() || null,
        census_code: settingsForm.census_code?.trim() || null,
        pin_code: settingsForm.pin_code?.trim() || null,
        existing_website_url: settingsForm.existing_website_url?.trim() || null,
        logo_url: settingsForm.logo_url || null,
        hero_image_url: settingsForm.hero_image_url || null,
        about_summary_en: settingsForm.about_summary_en?.trim() || null,
        about_summary_mr: settingsForm.about_summary_mr?.trim() || null,
        history_en: settingsForm.history_en?.trim() || null,
        history_mr: settingsForm.history_mr?.trim() || null,
        vision_en: settingsForm.vision_en?.trim() || null,
        vision_mr: settingsForm.vision_mr?.trim() || null,
        mission_en: settingsForm.mission_en?.trim() || null,
        mission_mr: settingsForm.mission_mr?.trim() || null,
        sarpanch_message_en: settingsForm.sarpanch_message_en?.trim() || null,
        sarpanch_message_mr: settingsForm.sarpanch_message_mr?.trim() || null,
        area_sq_km: settingsForm.area_sq_km ?? null,
        population_total: settingsForm.population_total ?? null,
        population_male: settingsForm.population_male ?? null,
        population_female: settingsForm.population_female ?? null,
        households_count: settingsForm.households_count ?? null,
        literacy_rate: settingsForm.literacy_rate ?? null,
        profile_source_en: settingsForm.profile_source_en?.trim() || null,
        profile_source_mr: settingsForm.profile_source_mr?.trim() || null,
        office_address_en: settingsForm.office_address_en?.trim() || null,
        office_address_mr: settingsForm.office_address_mr?.trim() || null,
        office_hours_en: settingsForm.office_hours_en?.trim() || null,
        office_hours_mr: settingsForm.office_hours_mr?.trim() || null,
        phone_primary: settingsForm.phone_primary?.trim() || null,
        phone_secondary: settingsForm.phone_secondary?.trim() || null,
        official_email: settingsForm.official_email?.trim() || null,
        map_url: settingsForm.map_url?.trim() || null,
      })
      .eq('id', 1);
    setBusy(false);
    if (error) {
      notify('err', error.message);
      return;
    }
    await refreshData();
    notify('ok', 'Site identity, profile, and contact settings saved.');
  };

  const togglePublished = async (table: string, id: string, current: boolean) => {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from(table).update({ published: !current }).eq('id', id);
    setBusy(false);
    if (error) {
      notify('err', error.message);
      return;
    }
    await refreshData();
  };

  const deleteRecord = async (table: string, id: string, storagePath?: string | null) => {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      setBusy(false);
      notify('err', error.message);
      return;
    }
    if (storagePath) {
      await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    }
    setBusy(false);
    await refreshData();
    notify('ok', 'Record removed.');
  };

  const addWard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('wards').insert({
      project_id: PROJECT_ID,
      ward_number: Number(wardForm.ward_number),
      name_en: wardForm.name_en.trim(),
      name_mr: wardForm.name_mr.trim() || null,
      area_description_en: wardForm.area_description_en.trim() || null,
      area_description_mr: wardForm.area_description_mr.trim() || null,
      reservation_category_en: wardForm.reservation_category_en.trim() || null,
      reservation_category_mr: wardForm.reservation_category_mr.trim() || null,
      seats_count: wardForm.seats_count ? Number(wardForm.seats_count) : null,
      published: wardForm.published,
    });
    setBusy(false);
    if (error) return notify('err', error.message);
    setWardForm({
      ward_number: '',
      name_en: '',
      name_mr: '',
      area_description_en: '',
      area_description_mr: '',
      reservation_category_en: '',
      reservation_category_mr: '',
      seats_count: '',
      published: true,
    });
    await refreshData();
    notify('ok', 'Ward record saved.');
  };

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('elected_members').insert({
      project_id: PROJECT_ID,
      name_en: memberForm.name_en.trim(),
      name_mr: memberForm.name_mr.trim() || null,
      designation_en: memberForm.designation_en.trim(),
      designation_mr: memberForm.designation_mr.trim() || null,
      ward_number: memberForm.ward_number ? Number(memberForm.ward_number) : null,
      tenure_from: memberForm.tenure_from || null,
      tenure_to: memberForm.tenure_to || null,
      phone: memberForm.phone.trim() || null,
      email: memberForm.email.trim() || null,
      photo_url: memberForm.photo_url || null,
      photo_storage_path: memberForm.photo_storage_path || null,
      is_leadership: memberForm.is_leadership,
      published: memberForm.published,
    });
    setBusy(false);
    if (error) return notify('err', error.message);
    setMemberForm({
      name_en: '',
      name_mr: '',
      designation_en: '',
      designation_mr: '',
      ward_number: '',
      tenure_from: '',
      tenure_to: '',
      phone: '',
      email: '',
      is_leadership: false,
      published: true,
      photo_url: '',
      photo_storage_path: '',
    });
    await refreshData();
    notify('ok', 'Elected member saved.');
  };

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('staff_employees').insert({
      project_id: PROJECT_ID,
      name_en: staffForm.name_en.trim(),
      name_mr: staffForm.name_mr.trim() || null,
      designation_en: staffForm.designation_en.trim(),
      designation_mr: staffForm.designation_mr.trim() || null,
      department_en: staffForm.department_en.trim() || null,
      department_mr: staffForm.department_mr.trim() || null,
      phone: staffForm.phone.trim() || null,
      email: staffForm.email.trim() || null,
      office_timing_en: staffForm.office_timing_en.trim() || null,
      office_timing_mr: staffForm.office_timing_mr.trim() || null,
      photo_url: staffForm.photo_url || null,
      photo_storage_path: staffForm.photo_storage_path || null,
      published: staffForm.published,
    });
    setBusy(false);
    if (error) return notify('err', error.message);
    setStaffForm({
      name_en: '',
      name_mr: '',
      designation_en: '',
      designation_mr: '',
      department_en: '',
      department_mr: '',
      phone: '',
      email: '',
      office_timing_en: '',
      office_timing_mr: '',
      published: true,
      photo_url: '',
      photo_storage_path: '',
    });
    await refreshData();
    notify('ok', 'Staff record saved.');
  };

  const addNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('notices').insert({
      project_id: PROJECT_ID,
      title_en: noticeForm.title_en.trim(),
      title_mr: noticeForm.title_mr.trim() || null,
      category: noticeForm.category,
      summary_en: noticeForm.summary_en.trim() || null,
      summary_mr: noticeForm.summary_mr.trim() || null,
      notice_date: noticeForm.notice_date,
      valid_until: noticeForm.valid_until || null,
      pdf_url: noticeForm.pdf_url || null,
      pdf_storage_path: noticeForm.pdf_storage_path || null,
      pdf_filename: noticeForm.pdf_filename || null,
      is_featured: noticeForm.is_featured,
      published: noticeForm.published,
    });
    setBusy(false);
    if (error) return notify('err', error.message);
    setNoticeForm({
      title_en: '',
      title_mr: '',
      category: 'announcement',
      summary_en: '',
      summary_mr: '',
      notice_date: new Date().toISOString().slice(0, 10),
      valid_until: '',
      is_featured: false,
      published: true,
      pdf_url: '',
      pdf_storage_path: '',
      pdf_filename: '',
    });
    await refreshData();
    notify('ok', 'Notice saved.');
  };

  const addWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from('development_works').insert({
      project_id: PROJECT_ID,
      title_en: workForm.title_en.trim(),
      title_mr: workForm.title_mr.trim() || null,
      category_en: workForm.category_en.trim() || null,
      category_mr: workForm.category_mr.trim() || null,
      ward_number: workForm.ward_number ? Number(workForm.ward_number) : null,
      status: workForm.status,
      sanctioned_year: workForm.sanctioned_year ? Number(workForm.sanctioned_year) : null,
      implementing_agency_en: workForm.implementing_agency_en.trim() || null,
      implementing_agency_mr: workForm.implementing_agency_mr.trim() || null,
      description_en: workForm.description_en.trim() || null,
      description_mr: workForm.description_mr.trim() || null,
      before_photo_url: workForm.before_photo_url || null,
      after_photo_url: workForm.after_photo_url || null,
      pdf_url: workForm.pdf_url || null,
      pdf_storage_path: workForm.pdf_storage_path || null,
      pdf_filename: workForm.pdf_filename || null,
      published: workForm.published,
    });
    setBusy(false);
    if (error) return notify('err', error.message);
    setWorkForm({
      title_en: '',
      title_mr: '',
      category_en: '',
      category_mr: '',
      ward_number: '',
      status: 'planned',
      sanctioned_year: '',
      implementing_agency_en: '',
      implementing_agency_mr: '',
      description_en: '',
      description_mr: '',
      before_photo_url: '',
      after_photo_url: '',
      pdf_url: '',
      pdf_storage_path: '',
      pdf_filename: '',
      published: true,
    });
    await refreshData();
    notify('ok', 'Development work saved.');
  };

  const addDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !docForm.pdf_url) {
      return notify('err', 'Upload a PDF file before saving this attachment.');
    }
    setBusy(true);
    const { error } = await supabase.from('page_documents').insert({
      project_id: PROJECT_ID,
      page_slug: docForm.page_slug,
      title_en: docForm.title_en.trim(),
      title_mr: docForm.title_mr.trim() || null,
      document_date: docForm.document_date || null,
      pdf_url: docForm.pdf_url,
      storage_path: docForm.storage_path || null,
      filename: docForm.filename || null,
      file_size_bytes: docForm.file_size_bytes || null,
      published: docForm.published,
    });
    setBusy(false);
    if (error) return notify('err', error.message);
    setDocForm({
      page_slug: 'about',
      title_en: '',
      title_mr: '',
      document_date: new Date().toISOString().slice(0, 10),
      published: true,
      pdf_url: '',
      storage_path: '',
      filename: '',
      file_size_bytes: 0,
    });
    await refreshData();
    notify('ok', 'Official PDF document attached.');
  };

  const auditItems = [
    { label: 'Verified Marathi Gram Panchayat name', done: Boolean(settings.gp_name_mr), tab: 'settings' as AdminTab },
    { label: 'LGD / Census / PIN codes', done: Boolean(settings.lgd_code || settings.pin_code), tab: 'settings' as AdminTab },
    { label: 'Official logo & hero banner photo', done: Boolean(settings.logo_url && settings.hero_image_url), tab: 'settings' as AdminTab },
    { label: 'About Gram Panchayat overview', done: Boolean(settings.about_summary_en || settings.about_summary_mr), tab: 'settings' as AdminTab },
    { label: 'Village Profile demographics', done: settings.population_total != null, tab: 'settings' as AdminTab },
    { label: 'Official office address & contact details', done: Boolean(settings.office_address_en && (settings.phone_primary || settings.official_email)), tab: 'settings' as AdminTab },
    { label: 'Published Wards', done: wards.some((w) => w.published), tab: 'wards' as AdminTab },
    { label: 'Published Elected Members', done: members.some((m) => m.published), tab: 'members' as AdminTab },
    { label: 'Published Staff Directory', done: staff.some((s) => s.published), tab: 'staff' as AdminTab },
    { label: 'Published Gallery Photographs', done: gallery.some((g) => g.published), tab: 'gallery' as AdminTab },
    { label: 'Published Notices / Announcements', done: notices.some((n) => n.published), tab: 'notices' as AdminTab },
    { label: 'Published Development Works', done: works.some((w) => w.published), tab: 'works' as AdminTab },
  ];

  const inputCls = 'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded focus:border-[#0F2B5B] focus:outline-none';
  const labelCls = 'block text-xs font-medium text-slate-700 mb-1';

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
      <div className="gp-tricolor-strip w-full" aria-hidden="true" />
      <header className="bg-[#0F2B5B] text-white border-b border-[#0A1F42]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CivicEmblem logoUrl={settings.logo_url} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">{settings.gp_name_en} Gram Panchayat Admin</p>
              <p className="text-xs text-slate-300 font-mono truncate">{PROJECT_ID}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs">
            <span className="hidden md:inline text-slate-300">{adminUser?.email}</span>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Site
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1B6B3A] hover:bg-[#15572f] text-white font-semibold"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav aria-label="Admin sections" className="bg-white border border-slate-200 rounded-md p-2 space-y-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setStatusMsg(null);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded text-sm font-medium text-left transition-colors ${
                    tab === t.id
                      ? 'bg-[#0F2B5B] text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9 space-y-6">
          {statusMsg && (
            <div
              className={`rounded-md px-4 py-3 text-sm border ${
                statusMsg.kind === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* TAB: OVERVIEW & MISSING INFO AUDIT */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Wards', count: wards.length },
                  { label: 'Elected Members', count: members.length },
                  { label: 'Gallery Photos', count: gallery.length },
                  { label: 'Notices', count: notices.length },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white border border-slate-200 rounded-md p-4">
                    <p className="text-xs text-slate-500">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-[#0F2B5B] tabular-nums">{stat.count}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-md p-6">
                <h2 className="text-base font-semibold text-[#0F2B5B]">
                  Missing Information Readiness Checklist
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Track which official client items are verified and published on the public portal.
                </p>
                <div className="mt-4 divide-y divide-slate-200">
                  {auditItems.map((item) => (
                    <div key={item.label} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {item.done ? (
                          <CheckCircle2 className="h-4 w-4 text-[#1B6B3A] shrink-0" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                        )}
                        <span className={item.done ? 'text-slate-700' : 'text-slate-900 font-medium'}>
                          {item.label}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTab(item.tab)}
                        className="text-xs font-semibold text-[#0F2B5B] hover:underline shrink-0"
                      >
                        {item.done ? 'Edit' : 'Add now'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SETTINGS / IDENTITY / ABOUT / VILLAGE PROFILE / CONTACT */}
          {tab === 'settings' && (
            <form onSubmit={saveSettings} className="bg-white border border-slate-200 rounded-md p-6 space-y-6">
              <h2 className="text-lg font-semibold text-[#0F2B5B]">
                Identity, About, Village Profile &amp; Contact
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Gram Panchayat Name (English)</label>
                  <input className={inputCls} value={settingsForm.gp_name_en} onChange={(e) => setSettingsForm({ ...settingsForm, gp_name_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Verified Marathi Name (verify from official seal/letterhead)</label>
                  <input className={inputCls} value={settingsForm.gp_name_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, gp_name_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>LGD Code</label>
                  <input className={inputCls} value={settingsForm.lgd_code || ''} onChange={(e) => setSettingsForm({ ...settingsForm, lgd_code: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Census Code</label>
                  <input className={inputCls} value={settingsForm.census_code || ''} onChange={(e) => setSettingsForm({ ...settingsForm, census_code: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>PIN Code</label>
                  <input className={inputCls} value={settingsForm.pin_code || ''} onChange={(e) => setSettingsForm({ ...settingsForm, pin_code: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Existing Website URL (if any)</label>
                  <input className={inputCls} value={settingsForm.existing_website_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, existing_website_url: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-5">
                <div>
                  <label className={labelCls}>Official Logo / Emblem</label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Logo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSingle('branding', e.target.files?.[0], ({ publicUrl }) =>
                          setSettingsForm((prev) => ({ ...prev, logo_url: publicUrl }))
                        )
                      }
                    />
                  </label>
                  {settingsForm.logo_url && <p className="mt-1 text-xs text-[#1B6B3A]">Logo uploaded</p>}
                </div>
                <div>
                  <label className={labelCls}>Homepage Hero / Office Photo</label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Hero Photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSingle('branding', e.target.files?.[0], ({ publicUrl }) =>
                          setSettingsForm((prev) => ({ ...prev, hero_image_url: publicUrl }))
                        )
                      }
                    />
                  </label>
                  {settingsForm.hero_image_url && <p className="mt-1 text-xs text-[#1B6B3A]">Hero photo uploaded</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-5">
                <div>
                  <label className={labelCls}>About Summary (English)</label>
                  <textarea rows={3} className={inputCls} value={settingsForm.about_summary_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, about_summary_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>About Summary (Marathi)</label>
                  <textarea rows={3} className={inputCls} value={settingsForm.about_summary_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, about_summary_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>History (English)</label>
                  <textarea rows={3} className={inputCls} value={settingsForm.history_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, history_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>History (Marathi)</label>
                  <textarea rows={3} className={inputCls} value={settingsForm.history_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, history_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Vision (English)</label>
                  <textarea rows={2} className={inputCls} value={settingsForm.vision_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, vision_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Vision (Marathi)</label>
                  <textarea rows={2} className={inputCls} value={settingsForm.vision_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, vision_mr: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-200 pt-5">
                <div>
                  <label className={labelCls}>Area (sq. km)</label>
                  <input type="number" step="0.01" className={inputCls} value={settingsForm.area_sq_km ?? ''} onChange={(e) => setSettingsForm({ ...settingsForm, area_sq_km: e.target.value ? Number(e.target.value) : null })} />
                </div>
                <div>
                  <label className={labelCls}>Total Population</label>
                  <input type="number" className={inputCls} value={settingsForm.population_total ?? ''} onChange={(e) => setSettingsForm({ ...settingsForm, population_total: e.target.value ? Number(e.target.value) : null })} />
                </div>
                <div>
                  <label className={labelCls}>Male Population</label>
                  <input type="number" className={inputCls} value={settingsForm.population_male ?? ''} onChange={(e) => setSettingsForm({ ...settingsForm, population_male: e.target.value ? Number(e.target.value) : null })} />
                </div>
                <div>
                  <label className={labelCls}>Female Population</label>
                  <input type="number" className={inputCls} value={settingsForm.population_female ?? ''} onChange={(e) => setSettingsForm({ ...settingsForm, population_female: e.target.value ? Number(e.target.value) : null })} />
                </div>
                <div>
                  <label className={labelCls}>Households</label>
                  <input type="number" className={inputCls} value={settingsForm.households_count ?? ''} onChange={(e) => setSettingsForm({ ...settingsForm, households_count: e.target.value ? Number(e.target.value) : null })} />
                </div>
                <div>
                  <label className={labelCls}>Literacy Rate (%)</label>
                  <input type="number" step="0.01" className={inputCls} value={settingsForm.literacy_rate ?? ''} onChange={(e) => setSettingsForm({ ...settingsForm, literacy_rate: e.target.value ? Number(e.target.value) : null })} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-5">
                <div>
                  <label className={labelCls}>Office Address (English)</label>
                  <textarea rows={2} className={inputCls} value={settingsForm.office_address_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_address_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Office Address (Marathi)</label>
                  <textarea rows={2} className={inputCls} value={settingsForm.office_address_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_address_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Office Hours (English)</label>
                  <input className={inputCls} value={settingsForm.office_hours_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_hours_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Office Hours (Marathi)</label>
                  <input className={inputCls} value={settingsForm.office_hours_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_hours_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Primary Phone</label>
                  <input className={inputCls} value={settingsForm.phone_primary || ''} onChange={(e) => setSettingsForm({ ...settingsForm, phone_primary: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Official Email</label>
                  <input type="email" className={inputCls} value={settingsForm.official_email || ''} onChange={(e) => setSettingsForm({ ...settingsForm, official_email: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Verified Map URL (optional)</label>
                  <input className={inputCls} placeholder="https://maps.google.com/..." value={settingsForm.map_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, map_url: e.target.value })} />
                </div>
              </div>

              <button type="submit" disabled={busy} className="px-5 py-2.5 text-sm font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42] disabled:opacity-50">
                Save All Settings
              </button>
            </form>
          )}

          {/* TAB: WARDS */}
          {tab === 'wards' && (
            <div className="space-y-6">
              <form onSubmit={addWard} className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F2B5B]">Add Ward</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelCls}>Ward Number *</label>
                    <input required type="number" className={inputCls} value={wardForm.ward_number} onChange={(e) => setWardForm({ ...wardForm, ward_number: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Name (English) *</label>
                    <input required className={inputCls} value={wardForm.name_en} onChange={(e) => setWardForm({ ...wardForm, name_en: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Name (Marathi)</label>
                    <input className={inputCls} value={wardForm.name_mr} onChange={(e) => setWardForm({ ...wardForm, name_mr: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Seats Count</label>
                    <input type="number" className={inputCls} value={wardForm.seats_count} onChange={(e) => setWardForm({ ...wardForm, seats_count: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Reservation (English)</label>
                    <input className={inputCls} value={wardForm.reservation_category_en} onChange={(e) => setWardForm({ ...wardForm, reservation_category_en: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Reservation (Marathi)</label>
                    <input className={inputCls} value={wardForm.reservation_category_mr} onChange={(e) => setWardForm({ ...wardForm, reservation_category_mr: e.target.value })} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <textarea rows={2} placeholder="Area description (English)" className={inputCls} value={wardForm.area_description_en} onChange={(e) => setWardForm({ ...wardForm, area_description_en: e.target.value })} />
                  <textarea rows={2} placeholder="Area description (Marathi)" className={inputCls} value={wardForm.area_description_mr} onChange={(e) => setWardForm({ ...wardForm, area_description_mr: e.target.value })} />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={wardForm.published} onChange={(e) => setWardForm({ ...wardForm, published: e.target.checked })} />
                  Publish immediately
                </label>
                <div>
                  <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42]">
                    Save Ward
                  </button>
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
                {wards.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No wards added yet.</p>
                ) : (
                  wards.map((w) => (
                    <div key={w.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">Ward {w.ward_number}: {w.name_en}</p>
                        <p className="text-xs text-slate-500">{w.published ? 'Published' : 'Draft'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => togglePublished('wards', w.id, w.published)} className="text-xs font-medium text-[#0F2B5B] hover:underline">
                          {w.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => deleteRecord('wards', w.id)} className="text-red-700 hover:text-red-900" aria-label={`Delete Ward ${w.ward_number}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: ELECTED MEMBERS */}
          {tab === 'members' && (
            <div className="space-y-6">
              <form onSubmit={addMember} className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F2B5B]">Add Elected Member</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Full Name (English) *" className={inputCls} value={memberForm.name_en} onChange={(e) => setMemberForm({ ...memberForm, name_en: e.target.value })} />
                  <input placeholder="Full Name (Marathi)" className={inputCls} value={memberForm.name_mr} onChange={(e) => setMemberForm({ ...memberForm, name_mr: e.target.value })} />
                  <input required placeholder="Designation (English) *" className={inputCls} value={memberForm.designation_en} onChange={(e) => setMemberForm({ ...memberForm, designation_en: e.target.value })} />
                  <input placeholder="Designation (Marathi)" className={inputCls} value={memberForm.designation_mr} onChange={(e) => setMemberForm({ ...memberForm, designation_mr: e.target.value })} />
                  <input type="number" placeholder="Ward Number" className={inputCls} value={memberForm.ward_number} onChange={(e) => setMemberForm({ ...memberForm, ward_number: e.target.value })} />
                  <input placeholder="Phone" className={inputCls} value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
                  <input type="date" className={inputCls} value={memberForm.tenure_from} onChange={(e) => setMemberForm({ ...memberForm, tenure_from: e.target.value })} />
                  <input type="date" className={inputCls} value={memberForm.tenure_to} onChange={(e) => setMemberForm({ ...memberForm, tenure_to: e.target.value })} />
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {memberForm.photo_url ? 'Photo attached (replace)' : 'Upload Portrait Photo'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSingle('members', e.target.files?.[0], ({ publicUrl, storagePath }) =>
                          setMemberForm((prev) => ({ ...prev, photo_url: publicUrl, photo_storage_path: storagePath }))
                        )
                      }
                    />
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={memberForm.is_leadership} onChange={(e) => setMemberForm({ ...memberForm, is_leadership: e.target.checked })} />
                    Highlight in Homepage Leadership
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={memberForm.published} onChange={(e) => setMemberForm({ ...memberForm, published: e.target.checked })} />
                    Publish immediately
                  </label>
                </div>
                <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42]">
                  Save Member
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
                {members.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No elected members added yet.</p>
                ) : (
                  members.map((m) => (
                    <div key={m.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{m.name_en} — {m.designation_en}</p>
                        <p className="text-xs text-slate-500">{m.published ? 'Published' : 'Draft'}{m.ward_number != null ? ` · Ward ${m.ward_number}` : ''}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => togglePublished('elected_members', m.id, m.published)} className="text-xs font-medium text-[#0F2B5B] hover:underline">
                          {m.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => deleteRecord('elected_members', m.id, m.photo_storage_path)} className="text-red-700 hover:text-red-900" aria-label={`Delete ${m.name_en}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: STAFF */}
          {tab === 'staff' && (
            <div className="space-y-6">
              <form onSubmit={addStaff} className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F2B5B]">Add Staff / Employee</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Full Name (English) *" className={inputCls} value={staffForm.name_en} onChange={(e) => setStaffForm({ ...staffForm, name_en: e.target.value })} />
                  <input placeholder="Full Name (Marathi)" className={inputCls} value={staffForm.name_mr} onChange={(e) => setStaffForm({ ...staffForm, name_mr: e.target.value })} />
                  <input required placeholder="Designation (English) *" className={inputCls} value={staffForm.designation_en} onChange={(e) => setStaffForm({ ...staffForm, designation_en: e.target.value })} />
                  <input placeholder="Designation (Marathi)" className={inputCls} value={staffForm.designation_mr} onChange={(e) => setStaffForm({ ...staffForm, designation_mr: e.target.value })} />
                  <input placeholder="Department (English)" className={inputCls} value={staffForm.department_en} onChange={(e) => setStaffForm({ ...staffForm, department_en: e.target.value })} />
                  <input placeholder="Department (Marathi)" className={inputCls} value={staffForm.department_mr} onChange={(e) => setStaffForm({ ...staffForm, department_mr: e.target.value })} />
                  <input placeholder="Phone" className={inputCls} value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} />
                  <input placeholder="Email" className={inputCls} value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} />
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {staffForm.photo_url ? 'Photo attached' : 'Upload Photo (optional)'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSingle('staff', e.target.files?.[0], ({ publicUrl, storagePath }) =>
                          setStaffForm((prev) => ({ ...prev, photo_url: publicUrl, photo_storage_path: storagePath }))
                        )
                      }
                    />
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={staffForm.published} onChange={(e) => setStaffForm({ ...staffForm, published: e.target.checked })} />
                    Publish immediately
                  </label>
                </div>
                <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42]">
                  Save Staff Record
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
                {staff.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No staff records added yet.</p>
                ) : (
                  staff.map((s) => (
                    <div key={s.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{s.name_en} — {s.designation_en}</p>
                        <p className="text-xs text-slate-500">{s.published ? 'Published' : 'Draft'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => togglePublished('staff_employees', s.id, s.published)} className="text-xs font-medium text-[#0F2B5B] hover:underline">
                          {s.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => deleteRecord('staff_employees', s.id, s.photo_storage_path)} className="text-red-700 hover:text-red-900" aria-label={`Delete ${s.name_en}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: GALLERY & BULK UPLOAD */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <BulkMediaUploader onUploaded={refreshData} />

              <div className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h3 className="text-base font-semibold text-[#0F2B5B]">
                  Uploaded Photos ({gallery.length})
                </h3>
                {gallery.length === 0 ? (
                  <p className="text-sm text-slate-500">No photos uploaded yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {gallery.map((photo) => (
                      <div key={photo.id} className="border border-slate-200 rounded overflow-hidden">
                        {safeUrl(photo.image_url) ? (
                          <img
                            src={safeUrl(photo.image_url)!}
                            alt={photo.title_en}
                            referrerPolicy="no-referrer"
                            className="h-36 w-full object-cover bg-slate-100"
                          />
                        ) : (
                          <div className="h-36 w-full bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                            Invalid image URL
                          </div>
                        )}
                        <div className="p-3 space-y-2 text-xs">
                          <p className="font-semibold text-slate-900 truncate">{photo.title_en}</p>
                          <p className="text-slate-500">
                            {GALLERY_CATEGORY_LABELS[photo.category as GalleryCategory].en} · {photo.published ? 'Published' : 'Draft'}
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <button type="button" onClick={() => togglePublished('gallery_photos', photo.id, photo.published)} className="font-medium text-[#0F2B5B] hover:underline">
                              {photo.published ? 'Unpublish' : 'Publish'}
                            </button>
                            <button type="button" onClick={() => deleteRecord('gallery_photos', photo.id, photo.storage_path)} className="text-red-700 hover:text-red-900" aria-label={`Delete ${photo.title_en}`}>
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: NOTICES */}
          {tab === 'notices' && (
            <div className="space-y-6">
              <form onSubmit={addNotice} className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F2B5B]">Publish Notice / Announcement</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Notice Title (English) *" className={inputCls} value={noticeForm.title_en} onChange={(e) => setNoticeForm({ ...noticeForm, title_en: e.target.value })} />
                  <input placeholder="Notice Title (Marathi)" className={inputCls} value={noticeForm.title_mr} onChange={(e) => setNoticeForm({ ...noticeForm, title_mr: e.target.value })} />
                  <select className={inputCls} value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as NoticeCategory })}>
                    {(Object.keys(NOTICE_CATEGORY_LABELS) as NoticeCategory[]).map((c) => (
                      <option key={c} value={c}>{NOTICE_CATEGORY_LABELS[c].en} / {NOTICE_CATEGORY_LABELS[c].mr}</option>
                    ))}
                  </select>
                  <input type="date" required className={inputCls} value={noticeForm.notice_date} onChange={(e) => setNoticeForm({ ...noticeForm, notice_date: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <textarea rows={2} placeholder="Summary (English)" className={inputCls} value={noticeForm.summary_en} onChange={(e) => setNoticeForm({ ...noticeForm, summary_en: e.target.value })} />
                  <textarea rows={2} placeholder="Summary (Marathi)" className={inputCls} value={noticeForm.summary_mr} onChange={(e) => setNoticeForm({ ...noticeForm, summary_mr: e.target.value })} />
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {noticeForm.pdf_filename ? `PDF: ${noticeForm.pdf_filename}` : 'Attach Official PDF'}
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSingle('notices', e.target.files?.[0], ({ publicUrl, storagePath, filename }) =>
                          setNoticeForm((prev) => ({ ...prev, pdf_url: publicUrl, pdf_storage_path: storagePath, pdf_filename: filename }))
                        )
                      }
                    />
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={noticeForm.is_featured} onChange={(e) => setNoticeForm({ ...noticeForm, is_featured: e.target.checked })} />
                    Feature on Homepage
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={noticeForm.published} onChange={(e) => setNoticeForm({ ...noticeForm, published: e.target.checked })} />
                    Publish immediately
                  </label>
                </div>
                <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42]">
                  Save Notice
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
                {notices.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No notices added yet.</p>
                ) : (
                  notices.map((n) => (
                    <div key={n.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{n.title_en}</p>
                        <p className="text-xs text-slate-500">{NOTICE_CATEGORY_LABELS[n.category].en} · {formatDate(n.notice_date, 'en')} · {n.published ? 'Published' : 'Draft'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => togglePublished('notices', n.id, n.published)} className="text-xs font-medium text-[#0F2B5B] hover:underline">
                          {n.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => deleteRecord('notices', n.id, n.pdf_storage_path)} className="text-red-700 hover:text-red-900" aria-label={`Delete ${n.title_en}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: DEVELOPMENT WORKS */}
          {tab === 'works' && (
            <div className="space-y-6">
              <form onSubmit={addWork} className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F2B5B]">Add Development Work</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required placeholder="Work Title (English) *" className={inputCls} value={workForm.title_en} onChange={(e) => setWorkForm({ ...workForm, title_en: e.target.value })} />
                  <input placeholder="Work Title (Marathi)" className={inputCls} value={workForm.title_mr} onChange={(e) => setWorkForm({ ...workForm, title_mr: e.target.value })} />
                  <select className={inputCls} value={workForm.status} onChange={(e) => setWorkForm({ ...workForm, status: e.target.value as WorkStatus })}>
                    {(Object.keys(WORK_STATUS_LABELS) as WorkStatus[]).map((s) => (
                      <option key={s} value={s}>{WORK_STATUS_LABELS[s].en} / {WORK_STATUS_LABELS[s].mr}</option>
                    ))}
                  </select>
                  <input type="number" placeholder="Ward Number" className={inputCls} value={workForm.ward_number} onChange={(e) => setWorkForm({ ...workForm, ward_number: e.target.value })} />
                  <input type="number" placeholder="Sanctioned Year (e.g. 2025)" className={inputCls} value={workForm.sanctioned_year} onChange={(e) => setWorkForm({ ...workForm, sanctioned_year: e.target.value })} />
                  <input placeholder="Implementing Agency (English)" className={inputCls} value={workForm.implementing_agency_en} onChange={(e) => setWorkForm({ ...workForm, implementing_agency_en: e.target.value })} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <textarea rows={2} placeholder="Description (English)" className={inputCls} value={workForm.description_en} onChange={(e) => setWorkForm({ ...workForm, description_en: e.target.value })} />
                  <textarea rows={2} placeholder="Description (Marathi)" className={inputCls} value={workForm.description_mr} onChange={(e) => setWorkForm({ ...workForm, description_mr: e.target.value })} />
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {workForm.before_photo_url ? 'Before Photo Ready' : 'Before Photo'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl }) => setWorkForm((prev) => ({ ...prev, before_photo_url: publicUrl })))} />
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {workForm.after_photo_url ? 'After Photo Ready' : 'After Photo'}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl }) => setWorkForm((prev) => ({ ...prev, after_photo_url: publicUrl })))} />
                  </label>
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {workForm.pdf_filename ? `PDF: ${workForm.pdf_filename}` : 'Attach PDF'}
                    <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl, storagePath, filename }) => setWorkForm((prev) => ({ ...prev, pdf_url: publicUrl, pdf_storage_path: storagePath, pdf_filename: filename })))} />
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={workForm.published} onChange={(e) => setWorkForm({ ...workForm, published: e.target.checked })} />
                    Publish immediately
                  </label>
                </div>
                <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42]">
                  Save Work
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
                {works.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No development works added yet.</p>
                ) : (
                  works.map((w) => (
                    <div key={w.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{w.title_en}</p>
                        <p className="text-xs text-slate-500">{WORK_STATUS_LABELS[w.status].en} · {w.published ? 'Published' : 'Draft'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => togglePublished('development_works', w.id, w.published)} className="text-xs font-medium text-[#0F2B5B] hover:underline">
                          {w.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => deleteRecord('development_works', w.id, w.pdf_storage_path)} className="text-red-700 hover:text-red-900" aria-label={`Delete ${w.title_en}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB: PAGE PDF DOCUMENTS */}
          {tab === 'documents' && (
            <div className="space-y-6">
              <form onSubmit={addDocument} className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F2B5B]">Attach Official PDF to a Public Page</h2>
                <p className="text-xs text-slate-600">
                  Official PDFs appear strictly inside the selected public information page (no separate Downloads module).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select className={inputCls} value={docForm.page_slug} onChange={(e) => setDocForm({ ...docForm, page_slug: e.target.value as PageSlug })}>
                    {(Object.keys(PAGE_SLUG_LABELS) as PageSlug[]).map((slug) => (
                      <option key={slug} value={slug}>{PAGE_SLUG_LABELS[slug].en}</option>
                    ))}
                  </select>
                  <input type="date" className={inputCls} value={docForm.document_date} onChange={(e) => setDocForm({ ...docForm, document_date: e.target.value })} />
                  <input required placeholder="Document Title (English) *" className={inputCls} value={docForm.title_en} onChange={(e) => setDocForm({ ...docForm, title_en: e.target.value })} />
                  <input placeholder="Document Title (Marathi)" className={inputCls} value={docForm.title_mr} onChange={(e) => setDocForm({ ...docForm, title_mr: e.target.value })} />
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="inline-flex items-center gap-2 px-3 py-2 border border-slate-300 rounded cursor-pointer hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    {docForm.filename ? `PDF: ${docForm.filename} (${formatBytes(docForm.file_size_bytes)})` : 'Upload PDF File *'}
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) =>
                        handleUploadSingle('documents', e.target.files?.[0], ({ publicUrl, storagePath, filename, size }) =>
                          setDocForm((prev) => ({
                            ...prev,
                            pdf_url: publicUrl,
                            storage_path: storagePath,
                            filename,
                            file_size_bytes: size,
                          }))
                        )
                      }
                    />
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={docForm.published} onChange={(e) => setDocForm({ ...docForm, published: e.target.checked })} />
                    Publish immediately
                  </label>
                </div>
                <button type="submit" disabled={busy} className="px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42]">
                  Attach PDF
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
                {documents.length === 0 ? (
                  <p className="p-5 text-sm text-slate-500">No PDF attachments uploaded yet.</p>
                ) : (
                  documents.map((d) => (
                    <div key={d.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{d.title_en}</p>
                        <p className="text-xs text-slate-500">{PAGE_SLUG_LABELS[d.page_slug].en} · {formatBytes(d.file_size_bytes)} · {d.published ? 'Published' : 'Draft'}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => togglePublished('page_documents', d.id, d.published)} className="text-xs font-medium text-[#0F2B5B] hover:underline">
                          {d.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => deleteRecord('page_documents', d.id, d.storage_path)} className="text-red-700 hover:text-red-900" aria-label={`Delete ${d.title_en}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
