import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCheck,
  CheckSquare,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Hammer,
  Images,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Settings,
  Square,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  PROJECT_ID,
  STORAGE_BUCKET,
  type GalleryCategory,
  type GalleryPhoto,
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
import { isCloudinaryPath, safeUrl, supabase, uploadClientAsset } from '../../lib/supabase';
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

type PubFilter = 'all' | 'published' | 'draft';

const EMPTY_WARD = {
  ward_number: '',
  name_en: '',
  name_mr: '',
  population: '',
  seats_count: '',
  reservation_category_en: '',
  reservation_category_mr: '',
  area_description_en: '',
  area_description_mr: '',
  published: true,
};

const EMPTY_MEMBER = {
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
};

const EMPTY_STAFF = {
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
};

const EMPTY_NOTICE = {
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
};

const EMPTY_WORK = {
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
};

const EMPTY_DOC = {
  page_slug: 'about' as PageSlug,
  title_en: '',
  title_mr: '',
  document_date: new Date().toISOString().slice(0, 10),
  published: true,
  pdf_url: '',
  storage_path: '',
  filename: '',
  file_size_bytes: 0,
};

const EMPTY_GALLERY = {
  title_en: '',
  title_mr: '',
  category: 'village' as GalleryCategory,
  description_en: '',
  description_mr: '',
  taken_date: new Date().toISOString().slice(0, 10),
  is_featured: false,
  published: true,
};

function normalizeGalleryKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function galleryKeepScore(p: GalleryPhoto): number {
  let score = 0;
  if (p.is_featured) score += 100;
  if (p.published) score += 50;
  if (p.description_en?.trim() || p.description_mr?.trim()) score += 20;
  if (p.title_mr?.trim()) score += 10;
  if (p.taken_date) score += 5;
  return score;
}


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
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // List filter & UI helpers
  const [searchQuery, setSearchQuery] = useState('');
  const [pubFilter, setPubFilter] = useState<PubFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form states
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [wardForm, setWardForm] = useState(EMPTY_WARD);
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);
  const [staffForm, setStaffForm] = useState(EMPTY_STAFF);
  const [noticeForm, setNoticeForm] = useState(EMPTY_NOTICE);
  const [workForm, setWorkForm] = useState(EMPTY_WORK);
  const [docForm, setDocForm] = useState(EMPTY_DOC);
  const [galleryForm, setGalleryForm] = useState(EMPTY_GALLERY);
  const [confirmCleanDuplicates, setConfirmCleanDuplicates] = useState(false);
  const [selectedGalleryIds, setSelectedGalleryIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const switchTab = (next: AdminTab, openCreate = false) => {
    setTab(next);
    setSearchQuery('');
    setPubFilter('all');
    setEditingId(null);
    setConfirmDeleteId(null);
    setConfirmCleanDuplicates(false);
    setSelectedGalleryIds([]);
    setConfirmBulkDelete(false);
    setFormOpen(openCreate);
    setWardForm(EMPTY_WARD);
    setMemberForm(EMPTY_MEMBER);
    setStaffForm(EMPTY_STAFF);
    setNoticeForm(EMPTY_NOTICE);
    setWorkForm(EMPTY_WORK);
    setDocForm(EMPTY_DOC);
    setGalleryForm(EMPTY_GALLERY);
  };

  const notify = (kind: 'ok' | 'err', text: string) => setToast({ kind, text });

  const filteredWards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wards.filter((w) => {
      if (pubFilter === 'published' && !w.published) return false;
      if (pubFilter === 'draft' && w.published) return false;
      if (!q) return true;
      return `${w.ward_number} ${w.name_en} ${w.name_mr || ''}`.toLowerCase().includes(q);
    });
  }, [wards, searchQuery, pubFilter]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (pubFilter === 'published' && !m.published) return false;
      if (pubFilter === 'draft' && m.published) return false;
      if (!q) return true;
      return `${m.name_en} ${m.name_mr || ''} ${m.designation_en} ${m.designation_mr || ''}`.toLowerCase().includes(q);
    });
  }, [members, searchQuery, pubFilter]);

  const filteredStaff = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staff.filter((s) => {
      if (pubFilter === 'published' && !s.published) return false;
      if (pubFilter === 'draft' && s.published) return false;
      if (!q) return true;
      return `${s.name_en} ${s.name_mr || ''} ${s.designation_en} ${s.designation_mr || ''} ${s.phone || ''}`.toLowerCase().includes(q);
    });
  }, [staff, searchQuery, pubFilter]);

  const filteredNotices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notices.filter((n) => {
      if (pubFilter === 'published' && !n.published) return false;
      if (pubFilter === 'draft' && n.published) return false;
      if (!q) return true;
      return `${n.title_en} ${n.title_mr || ''} ${n.category}`.toLowerCase().includes(q);
    });
  }, [notices, searchQuery, pubFilter]);

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return works.filter((w) => {
      if (pubFilter === 'published' && !w.published) return false;
      if (pubFilter === 'draft' && w.published) return false;
      if (!q) return true;
      return `${w.title_en} ${w.title_mr || ''} ${w.status}`.toLowerCase().includes(q);
    });
  }, [works, searchQuery, pubFilter]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((d) => {
      if (pubFilter === 'published' && !d.published) return false;
      if (pubFilter === 'draft' && d.published) return false;
      if (!q) return true;
      return `${d.title_en} ${d.title_mr || ''} ${d.page_slug}`.toLowerCase().includes(q);
    });
  }, [documents, searchQuery, pubFilter]);

  const filteredGallery = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return gallery.filter((p) => {
      if (pubFilter === 'published' && !p.published) return false;
      if (pubFilter === 'draft' && p.published) return false;
      if (!q) return true;
      return `${p.title_en} ${p.title_mr || ''} ${p.description_en || ''} ${p.description_mr || ''} ${p.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [gallery, searchQuery, pubFilter]);

  const duplicateGallery = useMemo(() => {
    // Union-Find style grouping by exact image_url OR non-generic (title_en + category)
    const parent = new Map<string, string>();
    const find = (x: string): string => {
      let cur = x;
      while (parent.get(cur) !== cur) {
        cur = parent.get(cur) ?? cur;
      }
      return cur;
    };
    const union = (a: string, b: string) => {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) parent.set(rb, ra);
    };

    for (const p of gallery) parent.set(p.id, p.id);

    const byUrl = new Map<string, string>();
    const byTitleCat = new Map<string, string>();

    for (const p of gallery) {
      const urlKey = (p.image_url || '').trim().toLowerCase();
      if (urlKey) {
        const prev = byUrl.get(urlKey);
        if (prev) union(prev, p.id);
        else byUrl.set(urlKey, p.id);
      }
      const normTitle = normalizeGalleryKey(p.title_en || '');
      if (normTitle && normTitle !== 'village photograph') {
        const tcKey = `${p.category}::${normTitle}`;
        const prev = byTitleCat.get(tcKey);
        if (prev) union(prev, p.id);
        else byTitleCat.set(tcKey, p.id);
      }
    }

    const groups = new Map<string, GalleryPhoto[]>();
    for (const p of gallery) {
      const root = find(p.id);
      const list = groups.get(root) ?? [];
      list.push(p);
      groups.set(root, list);
    }

    const toRemove: GalleryPhoto[] = [];
    const removeIds = new Set<string>();

    for (const list of groups.values()) {
      if (list.length <= 1) continue;
      // Keep the highest-value unique photo (featured > published > has description > earliest created_at)
      const sorted = [...list].sort((a, b) => {
        const diff = galleryKeepScore(b) - galleryKeepScore(a);
        if (diff !== 0) return diff;
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return ta - tb;
      });
      for (const dup of sorted.slice(1)) {
        toRemove.push(dup);
        removeIds.add(dup.id);
      }
    }

    return { toRemove, removeIds };
  }, [gallery]);

  const draftGalleryCount = useMemo(
    () => gallery.filter((p) => !p.published).length,
    [gallery]
  );


  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F3F6FA] flex items-center justify-center text-sm text-slate-600">
        Verifying administrator session...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleUploadSingle = async (
    folder: 'branding' | 'members' | 'staff' | 'notices' | 'works' | 'documents',
    file: File | undefined,
    onDone: (res: { publicUrl: string; storagePath: string; filename: string; size: number }) => void
  ) => {
    if (!file) return;
    setBusy(true);
    try {
      const { publicUrl, storagePath } = await uploadClientAsset({
        folder,
        file,
        originalName: file.name,
        compress: file.type.startsWith('image/'),
      });
      onDone({ publicUrl, storagePath, filename: file.name, size: file.size });
      notify('ok', `Uploaded ${file.name}.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (table: string, id: string, current: boolean) => {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from(table).update({ published: !current }).eq('id', id);
    setBusy(false);
    if (error) return notify('err', error.message);
    await refreshData();
    notify('ok', !current ? 'Published on public portal.' : 'Moved to drafts.');
  };

  const deleteRecord = async (table: string, id: string, storagePath?: string | null) => {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      setBusy(false);
      return notify('err', error.message);
    }
    if (storagePath && !isCloudinaryPath(storagePath)) {
      await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
    }
    setBusy(false);
    setConfirmDeleteId(null);
    await refreshData();
    notify('ok', 'Record deleted.');
  };

  const saveGalleryPhoto = async (e: React.FormEvent, photoId: string) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase
      .from('gallery_photos')
      .update({
        title_en: galleryForm.title_en.trim() || 'Village Photograph',
        title_mr: galleryForm.title_mr.trim() || null,
        category: galleryForm.category,
        description_en: galleryForm.description_en.trim() || null,
        description_mr: galleryForm.description_mr.trim() || null,
        taken_date: galleryForm.taken_date || new Date().toISOString().slice(0, 10),
        is_featured: galleryForm.is_featured,
        published: galleryForm.published,
      })
      .eq('id', photoId);
    setBusy(false);
    if (error) return notify('err', error.message);
    setEditingId(null);
    await refreshData();
    notify('ok', 'Photo details updated.');
  };

  const publishAllDraftGallery = async () => {
    if (!supabase) return;
    const draftIds = gallery.filter((p) => !p.published).map((p) => p.id);
    if (draftIds.length === 0) return;
    setBusy(true);
    const { error } = await supabase
      .from('gallery_photos')
      .update({ published: true })
      .in('id', draftIds);
    setBusy(false);
    if (error) return notify('err', error.message);
    await refreshData();
    notify('ok', `Published ${draftIds.length} photo(s) live on the Gallery page.`);
  };

  const removeDuplicateGalleryPhotos = async () => {
    if (!supabase || duplicateGallery.toRemove.length === 0) return;
    setBusy(true);
    const ids = duplicateGallery.toRemove.map((p) => p.id);
    const supabasePaths = duplicateGallery.toRemove
      .map((p) => p.storage_path)
      .filter((path): path is string => Boolean(path && !isCloudinaryPath(path)));

    const { error } = await supabase.from('gallery_photos').delete().in('id', ids);
    if (error) {
      setBusy(false);
      return notify('err', error.message);
    }
    if (supabasePaths.length > 0) {
      await supabase.storage.from(STORAGE_BUCKET).remove(supabasePaths);
    }
    setBusy(false);
    setConfirmCleanDuplicates(false);
    setSelectedGalleryIds((prev) => prev.filter((id) => !ids.includes(id)));
    await refreshData();
    notify('ok', `Removed ${ids.length} duplicate photo(s). Kept the best unique copy of each.`);
  };

  const toggleSelectGalleryPhoto = (id: string) => {
    setConfirmBulkDelete(false);
    setSelectedGalleryIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllGallery = () => {
    setConfirmBulkDelete(false);
    const visibleIds = filteredGallery.map((p) => p.id);
    if (visibleIds.length === 0) return;
    const allSelected = visibleIds.every((id) => selectedGalleryIds.includes(id));
    if (allSelected) {
      setSelectedGalleryIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedGalleryIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const bulkUpdateSelectedGallery = async (published: boolean) => {
    if (!supabase) return;
    const visibleIdSet = new Set(filteredGallery.map((p) => p.id));
    const targetIds = selectedGalleryIds.filter((id) => visibleIdSet.has(id));
    if (targetIds.length === 0) return;
    setBusy(true);
    const { error } = await supabase
      .from('gallery_photos')
      .update({ published })
      .in('id', targetIds);
    setBusy(false);
    if (error) return notify('err', error.message);
    await refreshData();
    notify(
      'ok',
      published
        ? `Published ${targetIds.length} selected photo(s) live on the Gallery page.`
        : `Moved ${targetIds.length} selected photo(s) to drafts.`
    );
  };

  const bulkDeleteSelectedGallery = async () => {
    if (!supabase) return;
    const visibleIdSet = new Set(filteredGallery.map((p) => p.id));
    const targetPhotos = gallery.filter((p) => selectedGalleryIds.includes(p.id) && visibleIdSet.has(p.id));
    if (targetPhotos.length === 0) return;
    const targetIds = targetPhotos.map((p) => p.id);
    const supabasePaths = targetPhotos
      .map((p) => p.storage_path)
      .filter((path): path is string => Boolean(path && !isCloudinaryPath(path)));

    setBusy(true);
    const { error } = await supabase.from('gallery_photos').delete().in('id', targetIds);
    if (error) {
      setBusy(false);
      return notify('err', error.message);
    }
    if (supabasePaths.length > 0) {
      await supabase.storage.from(STORAGE_BUCKET).remove(supabasePaths);
    }
    setBusy(false);
    setConfirmBulkDelete(false);
    setSelectedGalleryIds((prev) => prev.filter((id) => !targetIds.includes(id)));
    if (editingId && targetIds.includes(editingId)) setEditingId(null);
    await refreshData();
    notify('ok', `Deleted ${targetIds.length} selected photo(s).`);
  };


  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase
      .from('site_settings')
      .update({
        gp_name_en: settingsForm.gp_name_en.trim() || 'Gundavali',
        gp_name_mr: settingsForm.gp_name_mr?.trim() || null,
        establishment_date: settingsForm.establishment_date?.trim() || null,
        lgd_code: settingsForm.lgd_code?.trim() || null,
        census_code: settingsForm.census_code?.trim() || null,
        pin_code: settingsForm.pin_code?.trim() || null,
        office_address_en: settingsForm.office_address_en?.trim() || null,
        office_address_mr: settingsForm.office_address_mr?.trim() || null,
        office_hours_en: settingsForm.office_hours_en?.trim() || null,
        office_hours_mr: settingsForm.office_hours_mr?.trim() || null,
        phone_primary: settingsForm.phone_primary?.trim() || null,
        official_email: settingsForm.official_email?.trim() || null,
        map_url: settingsForm.map_url?.trim() || null,
        facebook_url: settingsForm.facebook_url?.trim() || null,
        twitter_url: settingsForm.twitter_url?.trim() || null,
        instagram_url: settingsForm.instagram_url?.trim() || null,
        youtube_url: settingsForm.youtube_url?.trim() || null,
      })
      .eq('id', 1);
    setBusy(false);
    if (error) return notify('err', error.message);
    await refreshData();
    notify('ok', 'Office and contact settings saved.');
  };

  const saveWard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const payload = {
      project_id: PROJECT_ID,
      ward_number: Number(wardForm.ward_number),
      name_en: wardForm.name_en.trim(),
      name_mr: wardForm.name_mr.trim() || null,
      population: wardForm.population ? Number(wardForm.population) : null,
      seats_count: wardForm.seats_count ? Number(wardForm.seats_count) : null,
      reservation_category_en: wardForm.reservation_category_en.trim() || null,
      reservation_category_mr: wardForm.reservation_category_mr.trim() || null,
      area_description_en: wardForm.area_description_en.trim() || null,
      area_description_mr: wardForm.area_description_mr.trim() || null,
      published: wardForm.published,
    };
    const { error } = editingId
      ? await supabase.from('wards').update(payload).eq('id', editingId)
      : await supabase.from('wards').insert(payload);
    setBusy(false);
    if (error) return notify('err', error.message);
    if (!editingId) setWardForm(EMPTY_WARD);
    setEditingId(null);
    setFormOpen(false);
    await refreshData();
    notify('ok', editingId ? 'Ward updated.' : 'Ward added.');
  };

  const saveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const payload = {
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
    };
    const { error } = editingId
      ? await supabase.from('elected_members').update(payload).eq('id', editingId)
      : await supabase.from('elected_members').insert(payload);
    setBusy(false);
    if (error) return notify('err', error.message);
    if (!editingId) setMemberForm(EMPTY_MEMBER);
    setEditingId(null);
    setFormOpen(false);
    await refreshData();
    notify('ok', editingId ? 'Member updated.' : 'Member added.');
  };

  const saveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const payload = {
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
    };
    const { error } = editingId
      ? await supabase.from('staff_employees').update(payload).eq('id', editingId)
      : await supabase.from('staff_employees').insert(payload);
    setBusy(false);
    if (error) return notify('err', error.message);
    if (!editingId) setStaffForm(EMPTY_STAFF);
    setEditingId(null);
    setFormOpen(false);
    await refreshData();
    notify('ok', editingId ? 'Staff record updated.' : 'Staff record added.');
  };

  const saveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const payload = {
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
    };
    const { error } = editingId
      ? await supabase.from('notices').update(payload).eq('id', editingId)
      : await supabase.from('notices').insert(payload);
    setBusy(false);
    if (error) return notify('err', error.message);
    if (!editingId) setNoticeForm(EMPTY_NOTICE);
    setEditingId(null);
    setFormOpen(false);
    await refreshData();
    notify('ok', editingId ? 'Notice updated.' : 'Notice saved.');
  };

  const saveWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const payload = {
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
    };
    const { error } = editingId
      ? await supabase.from('development_works').update(payload).eq('id', editingId)
      : await supabase.from('development_works').insert(payload);
    setBusy(false);
    if (error) return notify('err', error.message);
    if (!editingId) setWorkForm(EMPTY_WORK);
    setEditingId(null);
    setFormOpen(false);
    await refreshData();
    notify('ok', editingId ? 'Development work updated.' : 'Development work added.');
  };

  const saveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !docForm.pdf_url) {
      return notify('err', 'Upload a PDF file first.');
    }
    setBusy(true);
    const payload = {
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
    };
    const { error } = await supabase.from('page_documents').insert(payload);
    setBusy(false);
    if (error) return notify('err', error.message);
    setDocForm(EMPTY_DOC);
    setFormOpen(false);
    await refreshData();
    notify('ok', 'PDF attached to page.');
  };

  const navTabs: Array<{
    id: AdminTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'settings', label: 'Office & Profile', icon: Settings },
    { id: 'wards', label: 'Wards', count: wards.length, icon: Building2 },
    { id: 'members', label: 'Members', count: members.length, icon: Users },
    { id: 'staff', label: 'Staff', count: staff.length, icon: UserCheck },
    { id: 'gallery', label: 'Gallery & ZIP', count: gallery.length, icon: Images },
    { id: 'notices', label: 'Notices', count: notices.length, icon: Megaphone },
    { id: 'works', label: 'Works', count: works.length, icon: Hammer },
    { id: 'documents', label: 'Page PDFs', count: documents.length, icon: FileText },
  ];

  const inputCls =
    'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:border-[#0F2B5B] focus:outline-none transition-colors';
  const labelCls = 'block text-xs font-medium text-slate-700 mb-1';

  const renderListToolbar = (addLabel: string, placeholder: string, onAdd: () => void) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:border-[#0F2B5B] focus:outline-none"
          />
        </div>
        <div className="flex items-center p-0.5 bg-slate-200/70 rounded-md text-xs">
          {(['all', 'published', 'draft'] as PubFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setPubFilter(f)}
              className={`px-3 py-1.5 rounded font-medium capitalize transition-colors ${
                pubFilter === f ? 'bg-white text-[#0F2B5B] shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0F2B5B] hover:bg-[#091D3F] text-white rounded-md shadow-sm transition-all whitespace-nowrap shrink-0"
      >
        {formOpen && !editingId ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        {formOpen && !editingId ? 'Close Form' : addLabel}
      </button>
    </div>
  );

  const renderRowActions = (params: {
    id: string;
    table: string;
    published: boolean;
    storagePath?: string | null;
    label: string;
    isEditing?: boolean;
    onEdit?: () => void;
  }) => {
    const isConfirming = confirmDeleteId === params.id;
    return (
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => togglePublished(params.table, params.id, params.published)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
            params.published
              ? 'border-emerald-200 bg-emerald-50 text-[#1B6B3A] hover:bg-emerald-100'
              : 'border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
          title={params.published ? 'Click to unpublish' : 'Click to publish'}
        >
          {params.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {params.published ? 'Live' : 'Draft'}
        </button>

        {params.onEdit && (
          <button
            type="button"
            onClick={params.onEdit}
            aria-expanded={Boolean(params.isEditing)}
            aria-label={params.isEditing ? `Close editor for ${params.label}` : `Edit ${params.label}`}
            className={`h-8 w-8 rounded border flex items-center justify-center transition-all duration-200 ${
              params.isEditing
                ? 'border-[#0F2B5B] bg-[#0F2B5B] text-white shadow-sm'
                : 'border-slate-200 text-slate-600 hover:text-[#0F2B5B] hover:border-[#0F2B5B]'
            }`}
          >
            {params.isEditing ? <X className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
          </button>
        )}

        {isConfirming ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => deleteRecord(params.table, params.id, params.storagePath)}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-red-700 text-white hover:bg-red-800"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="px-2 py-1 text-xs rounded border border-slate-300 text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteId(params.id)}
            className="h-8 w-8 rounded border border-slate-200 flex items-center justify-center text-slate-500 hover:text-red-700 hover:border-red-300 transition-colors"
            aria-label={`Delete ${params.label}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F3F6FA] flex flex-col">
      <div className="gp-tricolor-strip w-full" aria-hidden="true" />

      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-[#0F2B5B] text-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CivicEmblem logoUrl={settings.logo_url} size="sm" onDark />
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">
                {settings.gp_name_en} Gram Panchayat · Admin
              </p>
              <p className="text-xs text-slate-300 truncate">{adminUser?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white text-[#0F2B5B] hover:bg-slate-100 font-semibold transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Website</span>
            </Link>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Open public website in a new tab"
              aria-label="Open public website in a new tab"
              className="hidden sm:inline-flex items-center justify-center h-8 w-8 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1B6B3A] hover:bg-[#15572f] text-white font-semibold transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Mobile scrollable tab strip */}
      <nav
        aria-label="Admin mobile tabs"
        className="lg:hidden bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto"
      >
        {navTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              tab === t.id ? 'bg-[#0F2B5B] text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {t.label}
            {t.count != null ? ` (${t.count})` : ''}
          </button>
        ))}
      </nav>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Clean Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-22">
          <nav aria-label="Admin sections" className="gp-card p-2 space-y-0.5">
            {navTabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTab(t.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-all ${
                    active
                      ? 'bg-[#0F2B5B] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t.label}</span>
                  </span>
                  {t.count != null && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        active ? 'text-[#86EFAC]' : 'text-slate-400'
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <p className="mt-3 px-2 text-[11px] font-mono text-slate-400 truncate">
            {PROJECT_ID}
          </p>
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6 gp-animate-fade">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-[#0F2B5B]">Welcome back</h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  Manage Gundavali Gram Panchayat content, bulk photo uploads, and official PDFs.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Wards', value: wards.length, tab: 'wards' as AdminTab },
                  { label: 'Staff Directory', value: staff.length, tab: 'staff' as AdminTab },
                  { label: 'Gallery Photos', value: gallery.length, tab: 'gallery' as AdminTab },
                  { label: 'Notices & Works', value: notices.length + works.length, tab: 'notices' as AdminTab },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => switchTab(stat.tab)}
                    className="gp-card gp-card-interactive p-5 text-left"
                  >
                    <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                    <p className="mt-1.5 text-3xl font-bold text-[#0F2B5B] tabular-nums">
                      {stat.value}
                    </p>
                  </button>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="gp-card p-5">
                <h2 className="text-sm font-semibold text-slate-900 mb-3">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Upload Photos / ZIP', icon: Images, onClick: () => switchTab('gallery') },
                    { label: 'Post New Notice', icon: Megaphone, onClick: () => switchTab('notices', true) },
                    { label: 'Add Work Update', icon: Hammer, onClick: () => switchTab('works', true) },
                    { label: 'Edit Office Info', icon: Settings, onClick: () => switchTab('settings') },
                  ].map((act) => {
                    const Icon = act.icon;
                    return (
                      <button
                        key={act.label}
                        type="button"
                        onClick={act.onClick}
                        className="flex flex-col items-start gap-2.5 p-3.5 rounded-lg border border-slate-200 hover:border-[#0F2B5B] hover:bg-slate-50 transition-all text-left group"
                      >
                        <div className="h-9 w-9 rounded-md bg-slate-100 text-[#0F2B5B] flex items-center justify-center group-hover:bg-[#0F2B5B] group-hover:text-white transition-colors">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold text-slate-800">{act.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <form onSubmit={saveSettings} className="gp-card p-6 space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h1 className="text-lg font-bold text-[#0F2B5B]">Office &amp; Contact Details</h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage Gram Panchayat name, official codes, address, phone, email, hours, map link, and social media URLs.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 text-xs font-semibold bg-[#1B6B3A] hover:bg-[#15572f] text-white rounded-md shadow-sm disabled:opacity-50 shrink-0"
                >
                  {busy ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Gram Panchayat Name (English)</label>
                  <input className={inputCls} value={settingsForm.gp_name_en} onChange={(e) => setSettingsForm({ ...settingsForm, gp_name_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Gram Panchayat Name (Marathi)</label>
                  <input className={inputCls} value={settingsForm.gp_name_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, gp_name_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Establishment Date</label>
                  <input className={inputCls} placeholder="01.04.1977" value={settingsForm.establishment_date || ''} onChange={(e) => setSettingsForm({ ...settingsForm, establishment_date: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>PIN Code</label>
                  <input className={inputCls} value={settingsForm.pin_code || ''} onChange={(e) => setSettingsForm({ ...settingsForm, pin_code: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>LGD Code</label>
                  <input className={inputCls} value={settingsForm.lgd_code || ''} onChange={(e) => setSettingsForm({ ...settingsForm, lgd_code: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Census Code</label>
                  <input className={inputCls} value={settingsForm.census_code || ''} onChange={(e) => setSettingsForm({ ...settingsForm, census_code: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-5">
                <div>
                  <label className={labelCls}>Office Address (English)</label>
                  <textarea rows={2} className={inputCls} value={settingsForm.office_address_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_address_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Office Address (Marathi)</label>
                  <textarea rows={2} className={inputCls} value={settingsForm.office_address_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_address_mr: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Primary Phone</label>
                  <input className={inputCls} value={settingsForm.phone_primary || ''} onChange={(e) => setSettingsForm({ ...settingsForm, phone_primary: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Official Email</label>
                  <input type="email" className={inputCls} value={settingsForm.official_email || ''} onChange={(e) => setSettingsForm({ ...settingsForm, official_email: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Office Hours (English)</label>
                  <input className={inputCls} placeholder="Mon–Sat, 10:00 AM – 5:30 PM" value={settingsForm.office_hours_en || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_hours_en: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Office Hours (Marathi)</label>
                  <input className={inputCls} value={settingsForm.office_hours_mr || ''} onChange={(e) => setSettingsForm({ ...settingsForm, office_hours_mr: e.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Google Maps Location Link</label>
                  <input className={inputCls} placeholder="https://maps.google.com/..." value={settingsForm.map_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, map_url: e.target.value })} />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h2 className="text-sm font-semibold text-[#0F2B5B] mb-1">
                  Official Social Media Links (Footer Follow Us)
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Add only verified official Gram Panchayat social media accounts. Leave blank if not applicable.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>Facebook URL</label>
                    <input type="url" className={inputCls} placeholder="https://facebook.com/..." value={settingsForm.facebook_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, facebook_url: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>X (Twitter) URL</label>
                    <input type="url" className={inputCls} placeholder="https://x.com/..." value={settingsForm.twitter_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, twitter_url: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>Instagram URL</label>
                    <input type="url" className={inputCls} placeholder="https://instagram.com/..." value={settingsForm.instagram_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, instagram_url: e.target.value })} />
                  </div>
                  <div>
                    <label className={labelCls}>YouTube URL</label>
                    <input type="url" className={inputCls} placeholder="https://youtube.com/..." value={settingsForm.youtube_url || ''} onChange={(e) => setSettingsForm({ ...settingsForm, youtube_url: e.target.value })} />
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* WARDS */}
          {tab === 'wards' && (
            <div className="space-y-4">
              {renderListToolbar('Add Ward', 'Search wards...', () => {
                setEditingId(null);
                setWardForm(EMPTY_WARD);
                setFormOpen((v) => !v);
              })}

              <div className={`gp-accordion ${formOpen && !editingId ? 'is-open' : ''}`}>
                <div className="gp-accordion-inner">
                  <form onSubmit={saveWard} className="gp-card p-5 space-y-4 mb-1">
                    <h2 className="text-sm font-bold text-[#0F2B5B]">New Ward</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <input required type="number" placeholder="Ward Number *" className={inputCls} value={wardForm.ward_number} onChange={(e) => setWardForm({ ...wardForm, ward_number: e.target.value })} />
                      <input required placeholder="Name (English) *" className={inputCls} value={wardForm.name_en} onChange={(e) => setWardForm({ ...wardForm, name_en: e.target.value })} />
                      <input placeholder="Name (Marathi)" className={inputCls} value={wardForm.name_mr} onChange={(e) => setWardForm({ ...wardForm, name_mr: e.target.value })} />
                      <input type="number" placeholder="Population" className={inputCls} value={wardForm.population} onChange={(e) => setWardForm({ ...wardForm, population: e.target.value })} />
                      <input type="number" placeholder="Seats Count" className={inputCls} value={wardForm.seats_count} onChange={(e) => setWardForm({ ...wardForm, seats_count: e.target.value })} />
                      <input placeholder="Reservation (English)" className={inputCls} value={wardForm.reservation_category_en} onChange={(e) => setWardForm({ ...wardForm, reservation_category_en: e.target.value })} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                        <input type="checkbox" checked={wardForm.published} onChange={(e) => setWardForm({ ...wardForm, published: e.target.checked })} />
                        Publish on website
                      </label>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 text-xs rounded border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
                        <button type="submit" disabled={busy} className="px-4 py-1.5 text-xs font-semibold rounded bg-[#0F2B5B] hover:bg-[#091D3F] text-white disabled:opacity-60">Save Ward</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filteredWards.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No matching wards found.</p>
                ) : (
                  filteredWards.map((w) => {
                    const isEditingRow = editingId === w.id;
                    return (
                      <div
                        key={w.id}
                        className={`transition-colors duration-200 ${isEditingRow ? 'bg-[#F8FAFC] border-l-3 border-l-[#0F2B5B]' : 'hover:bg-slate-50/70'}`}
                      >
                        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              Ward {w.ward_number} · {w.name_en} {w.name_mr ? `(${w.name_mr})` : ''}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                              Population: {w.population != null ? w.population.toLocaleString('en-IN') : '—'}
                              {w.seats_count != null ? ` · Seats: ${w.seats_count}` : ''}
                            </p>
                          </div>
                          {renderRowActions({
                            id: w.id,
                            table: 'wards',
                            published: w.published,
                            label: `Ward ${w.ward_number}`,
                            isEditing: isEditingRow,
                            onEdit: () => {
                              if (isEditingRow) {
                                setEditingId(null);
                                return;
                              }
                              setFormOpen(false);
                              setEditingId(w.id);
                              setWardForm({
                                ward_number: String(w.ward_number),
                                name_en: w.name_en,
                                name_mr: w.name_mr || '',
                                population: w.population != null ? String(w.population) : '',
                                seats_count: w.seats_count != null ? String(w.seats_count) : '',
                                reservation_category_en: w.reservation_category_en || '',
                                reservation_category_mr: w.reservation_category_mr || '',
                                area_description_en: w.area_description_en || '',
                                area_description_mr: w.area_description_mr || '',
                                published: w.published,
                              });
                            },
                          })}
                        </div>

                        <div className={`gp-accordion ${isEditingRow ? 'is-open' : ''}`}>
                          <div className="gp-accordion-inner">
                            <form onSubmit={saveWard} className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-3.5">
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <input required type="number" placeholder="Ward Number *" className={inputCls} value={wardForm.ward_number} onChange={(e) => setWardForm({ ...wardForm, ward_number: e.target.value })} />
                                <input required placeholder="Name (English) *" className={inputCls} value={wardForm.name_en} onChange={(e) => setWardForm({ ...wardForm, name_en: e.target.value })} />
                                <input placeholder="Name (Marathi)" className={inputCls} value={wardForm.name_mr} onChange={(e) => setWardForm({ ...wardForm, name_mr: e.target.value })} />
                                <input type="number" placeholder="Population" className={inputCls} value={wardForm.population} onChange={(e) => setWardForm({ ...wardForm, population: e.target.value })} />
                                <input type="number" placeholder="Seats Count" className={inputCls} value={wardForm.seats_count} onChange={(e) => setWardForm({ ...wardForm, seats_count: e.target.value })} />
                                <input placeholder="Reservation (English)" className={inputCls} value={wardForm.reservation_category_en} onChange={(e) => setWardForm({ ...wardForm, reservation_category_en: e.target.value })} />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <label className="inline-flex items-center gap-2 text-xs text-slate-700">
                                  <input type="checkbox" checked={wardForm.published} onChange={(e) => setWardForm({ ...wardForm, published: e.target.checked })} />
                                  Publish on website
                                </label>
                                <div className="flex gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 text-xs rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">Cancel</button>
                                  <button type="submit" disabled={busy} className="px-4 py-1.5 text-xs font-semibold rounded bg-[#1B6B3A] hover:bg-[#15572f] text-white disabled:opacity-60">{busy ? 'Saving...' : 'Save Changes'}</button>
                                </div>
                              </div>
                            </form>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ELECTED MEMBERS */}
          {tab === 'members' && (
            <div className="space-y-4">
              {renderListToolbar('Add Member', 'Search members or Prashasak...', () => {
                setEditingId(null);
                setMemberForm(EMPTY_MEMBER);
                setFormOpen((v) => !v);
              })}

              <div className={`gp-accordion ${formOpen && !editingId ? 'is-open' : ''}`}>
                <div className="gp-accordion-inner">
                  <form onSubmit={saveMember} className="gp-card p-5 space-y-4 mb-1">
                    <h2 className="text-sm font-bold text-[#0F2B5B]">New Member / Prashasak</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input required placeholder="Full Name (English) *" className={inputCls} value={memberForm.name_en} onChange={(e) => setMemberForm({ ...memberForm, name_en: e.target.value })} />
                      <input placeholder="Full Name (Marathi)" className={inputCls} value={memberForm.name_mr} onChange={(e) => setMemberForm({ ...memberForm, name_mr: e.target.value })} />
                      <input required placeholder="Designation (English) *" className={inputCls} value={memberForm.designation_en} onChange={(e) => setMemberForm({ ...memberForm, designation_en: e.target.value })} />
                      <input placeholder="Designation (Marathi)" className={inputCls} value={memberForm.designation_mr} onChange={(e) => setMemberForm({ ...memberForm, designation_mr: e.target.value })} />
                      <input type="number" placeholder="Ward Number" className={inputCls} value={memberForm.ward_number} onChange={(e) => setMemberForm({ ...memberForm, ward_number: e.target.value })} />
                      <input placeholder="Phone" className={inputCls} value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          {memberForm.photo_url ? 'Replace Photo' : 'Upload Photo'}
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('members', e.target.files?.[0], ({ publicUrl, storagePath }) => setMemberForm((p) => ({ ...p, photo_url: publicUrl, photo_storage_path: storagePath })))} />
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={memberForm.is_leadership} onChange={(e) => setMemberForm({ ...memberForm, is_leadership: e.target.checked })} />
                          Feature on Homepage
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={memberForm.published} onChange={(e) => setMemberForm({ ...memberForm, published: e.target.checked })} />
                          Publish
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
                        <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#0F2B5B] hover:bg-[#091D3F] text-white disabled:opacity-60">Save Member</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filteredMembers.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No matching members found.</p>
                ) : (
                  filteredMembers.map((m) => {
                    const isEditingRow = editingId === m.id;
                    return (
                      <div
                        key={m.id}
                        className={`transition-colors duration-200 ${isEditingRow ? 'bg-[#F8FAFC] border-l-3 border-l-[#0F2B5B]' : 'hover:bg-slate-50/70'}`}
                      >
                        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {m.name_en} {m.name_mr ? `(${m.name_mr})` : ''}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {m.designation_en}
                              {m.ward_number != null ? ` · Ward ${m.ward_number}` : ''}
                              {m.is_leadership ? ' · Homepage Lead' : ''}
                            </p>
                          </div>
                          {renderRowActions({
                            id: m.id,
                            table: 'elected_members',
                            published: m.published,
                            storagePath: m.photo_storage_path,
                            label: m.name_en,
                            isEditing: isEditingRow,
                            onEdit: () => {
                              if (isEditingRow) {
                                setEditingId(null);
                                return;
                              }
                              setFormOpen(false);
                              setEditingId(m.id);
                              setMemberForm({
                                name_en: m.name_en,
                                name_mr: m.name_mr || '',
                                designation_en: m.designation_en,
                                designation_mr: m.designation_mr || '',
                                ward_number: m.ward_number != null ? String(m.ward_number) : '',
                                tenure_from: m.tenure_from || '',
                                tenure_to: m.tenure_to || '',
                                phone: m.phone || '',
                                email: m.email || '',
                                is_leadership: m.is_leadership,
                                published: m.published,
                                photo_url: m.photo_url || '',
                                photo_storage_path: m.photo_storage_path || '',
                              });
                            },
                          })}
                        </div>

                        <div className={`gp-accordion ${isEditingRow ? 'is-open' : ''}`}>
                          <div className="gp-accordion-inner">
                            <form onSubmit={saveMember} className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-3.5">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input required placeholder="Full Name (English) *" className={inputCls} value={memberForm.name_en} onChange={(e) => setMemberForm({ ...memberForm, name_en: e.target.value })} />
                                <input placeholder="Full Name (Marathi)" className={inputCls} value={memberForm.name_mr} onChange={(e) => setMemberForm({ ...memberForm, name_mr: e.target.value })} />
                                <input required placeholder="Designation (English) *" className={inputCls} value={memberForm.designation_en} onChange={(e) => setMemberForm({ ...memberForm, designation_en: e.target.value })} />
                                <input placeholder="Designation (Marathi)" className={inputCls} value={memberForm.designation_mr} onChange={(e) => setMemberForm({ ...memberForm, designation_mr: e.target.value })} />
                                <input type="number" placeholder="Ward Number" className={inputCls} value={memberForm.ward_number} onChange={(e) => setMemberForm({ ...memberForm, ward_number: e.target.value })} />
                                <input placeholder="Phone" className={inputCls} value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                <div className="flex flex-wrap items-center gap-4">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                                    <Upload className="h-3.5 w-3.5" />
                                    {memberForm.photo_url ? 'Replace Photo' : 'Upload Photo'}
                                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('members', e.target.files?.[0], ({ publicUrl, storagePath }) => setMemberForm((p) => ({ ...p, photo_url: publicUrl, photo_storage_path: storagePath })))} />
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" checked={memberForm.is_leadership} onChange={(e) => setMemberForm({ ...memberForm, is_leadership: e.target.checked })} />
                                    Feature on Homepage
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" checked={memberForm.published} onChange={(e) => setMemberForm({ ...memberForm, published: e.target.checked })} />
                                    Publish
                                  </label>
                                </div>
                                <div className="flex gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">Cancel</button>
                                  <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#1B6B3A] hover:bg-[#15572f] text-white disabled:opacity-60">{busy ? 'Saving...' : 'Save Changes'}</button>
                                </div>
                              </div>
                            </form>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* STAFF */}
          {tab === 'staff' && (
            <div className="space-y-4">
              {renderListToolbar('Add Staff', 'Search name, designation, or phone...', () => {
                setEditingId(null);
                setStaffForm(EMPTY_STAFF);
                setFormOpen((v) => !v);
              })}

              <div className={`gp-accordion ${formOpen && !editingId ? 'is-open' : ''}`}>
                <div className="gp-accordion-inner">
                  <form onSubmit={saveStaff} className="gp-card p-5 space-y-4 mb-1">
                    <h2 className="text-sm font-bold text-[#0F2B5B]">New Staff Member</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input required placeholder="Full Name (English) *" className={inputCls} value={staffForm.name_en} onChange={(e) => setStaffForm({ ...staffForm, name_en: e.target.value })} />
                      <input placeholder="Full Name (Marathi)" className={inputCls} value={staffForm.name_mr} onChange={(e) => setStaffForm({ ...staffForm, name_mr: e.target.value })} />
                      <input required placeholder="Designation (English) *" className={inputCls} value={staffForm.designation_en} onChange={(e) => setStaffForm({ ...staffForm, designation_en: e.target.value })} />
                      <input placeholder="Designation (Marathi)" className={inputCls} value={staffForm.designation_mr} onChange={(e) => setStaffForm({ ...staffForm, designation_mr: e.target.value })} />
                      <input placeholder="Phone Number" className={inputCls} value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} />
                      <input placeholder="Email (optional)" className={inputCls} value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          {staffForm.photo_url ? 'Replace Photo' : 'Upload Photo'}
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('staff', e.target.files?.[0], ({ publicUrl, storagePath }) => setStaffForm((p) => ({ ...p, photo_url: publicUrl, photo_storage_path: storagePath })))} />
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={staffForm.published} onChange={(e) => setStaffForm({ ...staffForm, published: e.target.checked })} />
                          Publish
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
                        <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#0F2B5B] hover:bg-[#091D3F] text-white disabled:opacity-60">Save Staff</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filteredStaff.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No matching staff records found.</p>
                ) : (
                  filteredStaff.map((s) => {
                    const isEditingRow = editingId === s.id;
                    return (
                      <div
                        key={s.id}
                        className={`transition-colors duration-200 ${isEditingRow ? 'bg-[#F8FAFC] border-l-3 border-l-[#0F2B5B]' : 'hover:bg-slate-50/70'}`}
                      >
                        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {s.name_en} {s.name_mr ? `· ${s.name_mr}` : ''}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                              {s.designation_en}
                              {s.phone ? ` · ${s.phone}` : ''}
                            </p>
                          </div>
                          {renderRowActions({
                            id: s.id,
                            table: 'staff_employees',
                            published: s.published,
                            storagePath: s.photo_storage_path,
                            label: s.name_en,
                            isEditing: isEditingRow,
                            onEdit: () => {
                              if (isEditingRow) {
                                setEditingId(null);
                                return;
                              }
                              setFormOpen(false);
                              setEditingId(s.id);
                              setStaffForm({
                                name_en: s.name_en,
                                name_mr: s.name_mr || '',
                                designation_en: s.designation_en,
                                designation_mr: s.designation_mr || '',
                                department_en: s.department_en || '',
                                department_mr: s.department_mr || '',
                                phone: s.phone || '',
                                email: s.email || '',
                                office_timing_en: s.office_timing_en || '',
                                office_timing_mr: s.office_timing_mr || '',
                                published: s.published,
                                photo_url: s.photo_url || '',
                                photo_storage_path: s.photo_storage_path || '',
                              });
                            },
                          })}
                        </div>

                        <div className={`gp-accordion ${isEditingRow ? 'is-open' : ''}`}>
                          <div className="gp-accordion-inner">
                            <form onSubmit={saveStaff} className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-3.5">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input required placeholder="Full Name (English) *" className={inputCls} value={staffForm.name_en} onChange={(e) => setStaffForm({ ...staffForm, name_en: e.target.value })} />
                                <input placeholder="Full Name (Marathi)" className={inputCls} value={staffForm.name_mr} onChange={(e) => setStaffForm({ ...staffForm, name_mr: e.target.value })} />
                                <input required placeholder="Designation (English) *" className={inputCls} value={staffForm.designation_en} onChange={(e) => setStaffForm({ ...staffForm, designation_en: e.target.value })} />
                                <input placeholder="Designation (Marathi)" className={inputCls} value={staffForm.designation_mr} onChange={(e) => setStaffForm({ ...staffForm, designation_mr: e.target.value })} />
                                <input placeholder="Phone Number" className={inputCls} value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} />
                                <input placeholder="Email (optional)" className={inputCls} value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                <div className="flex flex-wrap items-center gap-4">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                                    <Upload className="h-3.5 w-3.5" />
                                    {staffForm.photo_url ? 'Replace Photo' : 'Upload Photo'}
                                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('staff', e.target.files?.[0], ({ publicUrl, storagePath }) => setStaffForm((p) => ({ ...p, photo_url: publicUrl, photo_storage_path: storagePath })))} />
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" checked={staffForm.published} onChange={(e) => setStaffForm({ ...staffForm, published: e.target.checked })} />
                                    Publish
                                  </label>
                                </div>
                                <div className="flex gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">Cancel</button>
                                  <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#1B6B3A] hover:bg-[#15572f] text-white disabled:opacity-60">{busy ? 'Saving...' : 'Save Changes'}</button>
                                </div>
                              </div>
                            </form>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* GALLERY & BULK ZIP UPLOAD */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <BulkMediaUploader existingPhotos={gallery} onUploaded={refreshData} />

              <div className="gp-card p-6 space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-[#0F2B5B]">
                      Uploaded Gallery ({gallery.length})
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Only photos marked <strong className="text-[#1B6B3A]">Live</strong> appear on the public Gallery page. Tap the pencil icon to add descriptions or update the date.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {draftGalleryCount > 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={publishAllDraftGallery}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1B6B3A] hover:bg-[#15572f] text-white disabled:opacity-50"
                      >
                        <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Publish All Drafts ({draftGalleryCount})
                      </button>
                    )}

                    {duplicateGallery.toRemove.length > 0 && (
                      confirmCleanDuplicates ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-300 text-xs">
                          <span className="font-medium text-amber-900">
                            Delete {duplicateGallery.toRemove.length} duplicate(s)?
                          </span>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={removeDuplicateGalleryPhotos}
                            className="px-2 py-0.5 rounded bg-red-700 text-white font-semibold hover:bg-red-800 disabled:opacity-50"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCleanDuplicates(false)}
                            className="px-2 py-0.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmCleanDuplicates(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-amber-50 border border-amber-300 text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove Duplicates ({duplicateGallery.toRemove.length})
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Search, status filter & Select All */}
                {gallery.length > 0 && (() => {
                  const visibleIds = filteredGallery.map((p) => p.id);
                  const selectedVisibleIds = selectedGalleryIds.filter((id) => visibleIds.includes(id));
                  const allVisibleSelected =
                    visibleIds.length > 0 && selectedVisibleIds.length === visibleIds.length;

                  return (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 flex-1">
                          <div className="relative flex-1 min-w-[200px] max-w-sm">
                            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                            <input
                              type="search"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Search gallery by title or description..."
                              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:border-[#0F2B5B] focus:outline-none"
                            />
                          </div>
                          <div className="flex items-center p-0.5 bg-slate-200/70 rounded-md text-xs">
                            {(['all', 'published', 'draft'] as PubFilter[]).map((f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => setPubFilter(f)}
                                className={`px-3 py-1.5 rounded font-medium capitalize transition-colors ${
                                  pubFilter === f ? 'bg-white text-[#0F2B5B] shadow-sm' : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>

                        {filteredGallery.length > 0 && (
                          <button
                            type="button"
                            onClick={toggleSelectAllGallery}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md border transition-colors shrink-0 ${
                              allVisibleSelected
                                ? 'bg-[#0F2B5B] text-white border-[#0F2B5B] hover:bg-[#0A1F42]'
                                : 'bg-white text-[#0F2B5B] border-slate-300 hover:border-[#0F2B5B]'
                            }`}
                          >
                            {allVisibleSelected ? (
                              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Square className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {allVisibleSelected ? 'Deselect All' : `Select All (${filteredGallery.length})`}
                          </button>
                        )}
                      </div>

                      {selectedVisibleIds.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0F2B5B]/5 border border-[#0F2B5B]/20 text-xs">
                          <span className="font-semibold text-[#0F2B5B] tabular-nums">
                            {selectedVisibleIds.length} photo(s) selected
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => bulkUpdateSelectedGallery(true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#1B6B3A] text-white font-semibold hover:bg-[#15572f] disabled:opacity-50"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              Publish
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => bulkUpdateSelectedGallery(false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-50"
                            >
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              Draft
                            </button>
                            {confirmBulkDelete ? (
                              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-red-50 border border-red-200">
                                <span className="font-medium text-red-900">
                                  Delete {selectedVisibleIds.length}?
                                </span>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={bulkDeleteSelectedGallery}
                                  className="px-2 py-0.5 rounded bg-red-700 text-white font-semibold hover:bg-red-800 disabled:opacity-50"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmBulkDelete(false)}
                                  className="px-2 py-0.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmBulkDelete(true)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 bg-red-50 text-red-800 font-semibold hover:bg-red-100 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedGalleryIds([]);
                                setConfirmBulkDelete(false);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1.5 text-slate-600 hover:text-slate-900"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                              Clear
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {gallery.length === 0 ? (
                  <p className="text-sm text-slate-500">No photos uploaded yet. Use the uploader above to select photos, a folder, or a ZIP file.</p>
                ) : filteredGallery.length === 0 ? (
                  <p className="text-sm text-slate-500">No photos match the current search or filter.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
                    {filteredGallery.map((photo) => {
                      const isEditing = editingId === photo.id;
                      const isSelected = selectedGalleryIds.includes(photo.id);
                      const isDuplicate = duplicateGallery.removeIds.has(photo.id);
                      const isCloud = isCloudinaryPath(photo.storage_path);
                      return (
                        <div
                          key={photo.id}
                          className={`border rounded-lg overflow-hidden bg-white transition-all ${
                            isEditing
                              ? 'border-[#0F2B5B] shadow-sm md:col-span-2 xl:col-span-3'
                              : isSelected
                              ? 'border-[#0F2B5B] ring-2 ring-[#0F2B5B]/20'
                              : isDuplicate
                              ? 'border-amber-300'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className={isEditing ? 'grid grid-cols-1 md:grid-cols-[220px_1fr]' : ''}>
                            {safeUrl(photo.image_url) ? (
                              <div className="relative bg-slate-100">
                                <img
                                  src={safeUrl(photo.image_url)!}
                                  alt={photo.title_en}
                                  referrerPolicy="no-referrer"
                                  className={`${isEditing ? 'h-48 md:h-full' : 'h-40'} w-full object-cover bg-slate-100`}
                                />
                                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => toggleSelectGalleryPhoto(photo.id)}
                                    aria-label={isSelected ? `Deselect ${photo.title_en}` : `Select ${photo.title_en}`}
                                    aria-pressed={isSelected}
                                    className={`h-7 w-7 rounded flex items-center justify-center shadow-sm border transition-colors ${
                                      isSelected
                                        ? 'bg-[#0F2B5B] border-[#0F2B5B] text-white'
                                        : 'bg-white/95 border-slate-300 text-slate-600 hover:border-[#0F2B5B] hover:text-[#0F2B5B]'
                                    }`}
                                  >
                                    {isSelected ? (
                                      <CheckSquare className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                      <Square className="h-4 w-4" aria-hidden="true" />
                                    )}
                                  </button>
                                  {isDuplicate && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 border border-amber-300 text-[10px] font-semibold text-amber-900">
                                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                      Duplicate
                                    </span>
                                  )}
                                </div>
                                {photo.is_featured && (
                                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#0F2B5B]/90 text-[10px] font-semibold text-white">
                                    Featured
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div className="relative h-40 w-full bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                                <button
                                  type="button"
                                  onClick={() => toggleSelectGalleryPhoto(photo.id)}
                                  aria-label={isSelected ? `Deselect ${photo.title_en}` : `Select ${photo.title_en}`}
                                  aria-pressed={isSelected}
                                  className={`absolute top-2 left-2 h-7 w-7 rounded flex items-center justify-center shadow-sm border transition-colors ${
                                    isSelected
                                      ? 'bg-[#0F2B5B] border-[#0F2B5B] text-white'
                                      : 'bg-white/95 border-slate-300 text-slate-600 hover:border-[#0F2B5B]'
                                  }`}
                                >
                                  {isSelected ? (
                                    <CheckSquare className="h-4 w-4" aria-hidden="true" />
                                  ) : (
                                    <Square className="h-4 w-4" aria-hidden="true" />
                                  )}
                                </button>
                                Invalid URL
                              </div>
                            )}

                            <div className="p-3.5 space-y-2.5 text-xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-semibold text-slate-900 truncate">{photo.title_en}</p>
                                  {photo.title_mr && (
                                    <p className="text-slate-600 truncate">{photo.title_mr}</p>
                                  )}
                                  <p className="text-slate-500 mt-0.5">
                                    {GALLERY_CATEGORY_LABELS[photo.category as GalleryCategory].en}
                                    {photo.taken_date ? ` · ${formatDate(photo.taken_date, 'en')}` : ' · No date'}
                                    {` · ${isCloud ? 'Cloudinary' : 'Supabase'}`}
                                  </p>
                                </div>
                              </div>

                              {(photo.description_en || photo.description_mr) ? (
                                <p className="text-slate-600 line-clamp-2 leading-relaxed">
                                  {photo.description_en || photo.description_mr}
                                </p>
                              ) : (
                                <p className="text-slate-400 italic">No description yet</p>
                              )}

                              {renderRowActions({
                                id: photo.id,
                                table: 'gallery_photos',
                                published: photo.published,
                                storagePath: photo.storage_path,
                                label: photo.title_en,
                                isEditing,
                                onEdit: () => {
                                  if (isEditing) {
                                    setEditingId(null);
                                  } else {
                                    setFormOpen(false);
                                    setEditingId(photo.id);
                                    setGalleryForm({
                                      title_en: photo.title_en || '',
                                      title_mr: photo.title_mr || '',
                                      category: photo.category as GalleryCategory,
                                      description_en: photo.description_en || '',
                                      description_mr: photo.description_mr || '',
                                      taken_date: photo.taken_date || new Date().toISOString().slice(0, 10),
                                      is_featured: Boolean(photo.is_featured),
                                      published: Boolean(photo.published),
                                    });
                                  }
                                },
                              })}
                            </div>
                          </div>

                          {/* Smooth inline expand/collapse editor */}
                          <div className={`gp-accordion ${isEditing ? 'is-open' : ''}`}>
                            <div className="gp-accordion-inner">
                              <form
                                onSubmit={(e) => saveGalleryPhoto(e, photo.id)}
                                className="border-t border-slate-200 bg-slate-50 p-4 space-y-3 text-xs"
                              >
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                  <div>
                                    <label className={labelCls}>Title (English) *</label>
                                    <input
                                      required
                                      className={inputCls}
                                      value={galleryForm.title_en}
                                      onChange={(e) => setGalleryForm({ ...galleryForm, title_en: e.target.value })}
                                    />
                                  </div>
                                  <div>
                                    <label className={labelCls}>Title (Marathi)</label>
                                    <input
                                      className={inputCls}
                                      value={galleryForm.title_mr}
                                      onChange={(e) => setGalleryForm({ ...galleryForm, title_mr: e.target.value })}
                                    />
                                  </div>
                                  <div>
                                    <label className={labelCls}>Category</label>
                                    <select
                                      className={inputCls}
                                      value={galleryForm.category}
                                      onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value as GalleryCategory })}
                                    >
                                      {(Object.keys(GALLERY_CATEGORY_LABELS) as GalleryCategory[]).map((cat) => (
                                        <option key={cat} value={cat}>
                                          {GALLERY_CATEGORY_LABELS[cat].en} / {GALLERY_CATEGORY_LABELS[cat].mr}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className={labelCls}>Photo Date</label>
                                    <input
                                      type="date"
                                      className={inputCls}
                                      value={galleryForm.taken_date}
                                      onChange={(e) => setGalleryForm({ ...galleryForm, taken_date: e.target.value })}
                                    />
                                  </div>
                                  <div className="sm:col-span-2">
                                    <label className={labelCls}>Description (English)</label>
                                    <textarea
                                      rows={2}
                                      placeholder="Short caption describing this photograph"
                                      className={inputCls}
                                      value={galleryForm.description_en}
                                      onChange={(e) => setGalleryForm({ ...galleryForm, description_en: e.target.value })}
                                    />
                                  </div>
                                  <div className="sm:col-span-2">
                                    <label className={labelCls}>Description (Marathi)</label>
                                    <textarea
                                      rows={2}
                                      placeholder="छायाचित्राचे मराठी वर्णन"
                                      className={inputCls}
                                      value={galleryForm.description_mr}
                                      onChange={(e) => setGalleryForm({ ...galleryForm, description_mr: e.target.value })}
                                    />
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                  <div className="flex flex-wrap items-center gap-4">
                                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={galleryForm.is_featured}
                                        onChange={(e) => setGalleryForm({ ...galleryForm, is_featured: e.target.checked })}
                                      />
                                      Feature on Homepage
                                    </label>
                                    <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-[#1B6B3A]">
                                      <input
                                        type="checkbox"
                                        checked={galleryForm.published}
                                        onChange={(e) => setGalleryForm({ ...galleryForm, published: e.target.checked })}
                                      />
                                      Published (visible on public Gallery)
                                    </label>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      className="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="submit"
                                      disabled={busy}
                                      className="px-4 py-1.5 rounded bg-[#0F2B5B] text-white font-semibold hover:bg-[#0A1F42] disabled:opacity-50"
                                    >
                                      {busy ? 'Saving...' : 'Save Changes'}
                                    </button>
                                  </div>
                                </div>
                              </form>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* NOTICES */}
          {tab === 'notices' && (
            <div className="space-y-4">
              {renderListToolbar('Post Notice', 'Search notices...', () => {
                setEditingId(null);
                setNoticeForm(EMPTY_NOTICE);
                setFormOpen((v) => !v);
              })}

              <div className={`gp-accordion ${formOpen && !editingId ? 'is-open' : ''}`}>
                <div className="gp-accordion-inner">
                  <form onSubmit={saveNotice} className="gp-card p-5 space-y-4 mb-1">
                    <h2 className="text-sm font-bold text-[#0F2B5B]">New Notice / Announcement</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input required placeholder="Title (English) *" className={inputCls} value={noticeForm.title_en} onChange={(e) => setNoticeForm({ ...noticeForm, title_en: e.target.value })} />
                      <input placeholder="Title (Marathi)" className={inputCls} value={noticeForm.title_mr} onChange={(e) => setNoticeForm({ ...noticeForm, title_mr: e.target.value })} />
                      <select className={inputCls} value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as NoticeCategory })}>
                        {(Object.keys(NOTICE_CATEGORY_LABELS) as NoticeCategory[]).map((c) => (
                          <option key={c} value={c}>{NOTICE_CATEGORY_LABELS[c].en} / {NOTICE_CATEGORY_LABELS[c].mr}</option>
                        ))}
                      </select>
                      <input type="date" required className={inputCls} value={noticeForm.notice_date} onChange={(e) => setNoticeForm({ ...noticeForm, notice_date: e.target.value })} />
                      <textarea rows={2} placeholder="Summary (English)" className={inputCls} value={noticeForm.summary_en} onChange={(e) => setNoticeForm({ ...noticeForm, summary_en: e.target.value })} />
                      <textarea rows={2} placeholder="Summary (Marathi)" className={inputCls} value={noticeForm.summary_mr} onChange={(e) => setNoticeForm({ ...noticeForm, summary_mr: e.target.value })} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-4">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          {noticeForm.pdf_filename ? `PDF: ${noticeForm.pdf_filename}` : 'Attach PDF'}
                          <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUploadSingle('notices', e.target.files?.[0], ({ publicUrl, storagePath, filename }) => setNoticeForm((p) => ({ ...p, pdf_url: publicUrl, pdf_storage_path: storagePath, pdf_filename: filename })))} />
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={noticeForm.is_featured} onChange={(e) => setNoticeForm({ ...noticeForm, is_featured: e.target.checked })} />
                          Feature on Homepage
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={noticeForm.published} onChange={(e) => setNoticeForm({ ...noticeForm, published: e.target.checked })} />
                          Publish
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
                        <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#0F2B5B] hover:bg-[#091D3F] text-white disabled:opacity-60">Save Notice</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filteredNotices.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No notices posted yet.</p>
                ) : (
                  filteredNotices.map((n) => {
                    const isEditingRow = editingId === n.id;
                    return (
                      <div
                        key={n.id}
                        className={`transition-colors duration-200 ${isEditingRow ? 'bg-[#F8FAFC] border-l-3 border-l-[#0F2B5B]' : 'hover:bg-slate-50/70'}`}
                      >
                        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">{n.title_en}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {NOTICE_CATEGORY_LABELS[n.category].en} · {formatDate(n.notice_date, 'en')}
                              {n.pdf_url ? ' · PDF attached' : ''}
                            </p>
                          </div>
                          {renderRowActions({
                            id: n.id,
                            table: 'notices',
                            published: n.published,
                            storagePath: n.pdf_storage_path,
                            label: n.title_en,
                            isEditing: isEditingRow,
                            onEdit: () => {
                              if (isEditingRow) {
                                setEditingId(null);
                                return;
                              }
                              setFormOpen(false);
                              setEditingId(n.id);
                              setNoticeForm({
                                title_en: n.title_en,
                                title_mr: n.title_mr || '',
                                category: n.category,
                                summary_en: n.summary_en || '',
                                summary_mr: n.summary_mr || '',
                                notice_date: n.notice_date,
                                valid_until: n.valid_until || '',
                                is_featured: n.is_featured,
                                published: n.published,
                                pdf_url: n.pdf_url || '',
                                pdf_storage_path: n.pdf_storage_path || '',
                                pdf_filename: n.pdf_filename || '',
                              });
                            },
                          })}
                        </div>

                        <div className={`gp-accordion ${isEditingRow ? 'is-open' : ''}`}>
                          <div className="gp-accordion-inner">
                            <form onSubmit={saveNotice} className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-3.5">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input required placeholder="Title (English) *" className={inputCls} value={noticeForm.title_en} onChange={(e) => setNoticeForm({ ...noticeForm, title_en: e.target.value })} />
                                <input placeholder="Title (Marathi)" className={inputCls} value={noticeForm.title_mr} onChange={(e) => setNoticeForm({ ...noticeForm, title_mr: e.target.value })} />
                                <select className={inputCls} value={noticeForm.category} onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value as NoticeCategory })}>
                                  {(Object.keys(NOTICE_CATEGORY_LABELS) as NoticeCategory[]).map((c) => (
                                    <option key={c} value={c}>{NOTICE_CATEGORY_LABELS[c].en} / {NOTICE_CATEGORY_LABELS[c].mr}</option>
                                  ))}
                                </select>
                                <input type="date" required className={inputCls} value={noticeForm.notice_date} onChange={(e) => setNoticeForm({ ...noticeForm, notice_date: e.target.value })} />
                                <textarea rows={2} placeholder="Summary (English)" className={inputCls} value={noticeForm.summary_en} onChange={(e) => setNoticeForm({ ...noticeForm, summary_en: e.target.value })} />
                                <textarea rows={2} placeholder="Summary (Marathi)" className={inputCls} value={noticeForm.summary_mr} onChange={(e) => setNoticeForm({ ...noticeForm, summary_mr: e.target.value })} />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                <div className="flex flex-wrap items-center gap-4">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                                    <Upload className="h-3.5 w-3.5" />
                                    {noticeForm.pdf_filename ? `PDF: ${noticeForm.pdf_filename}` : 'Attach PDF'}
                                    <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUploadSingle('notices', e.target.files?.[0], ({ publicUrl, storagePath, filename }) => setNoticeForm((p) => ({ ...p, pdf_url: publicUrl, pdf_storage_path: storagePath, pdf_filename: filename })))} />
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" checked={noticeForm.is_featured} onChange={(e) => setNoticeForm({ ...noticeForm, is_featured: e.target.checked })} />
                                    Feature on Homepage
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" checked={noticeForm.published} onChange={(e) => setNoticeForm({ ...noticeForm, published: e.target.checked })} />
                                    Publish
                                  </label>
                                </div>
                                <div className="flex gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">Cancel</button>
                                  <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#1B6B3A] hover:bg-[#15572f] text-white disabled:opacity-60">{busy ? 'Saving...' : 'Save Changes'}</button>
                                </div>
                              </div>
                            </form>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* DEVELOPMENT WORKS */}
          {tab === 'works' && (
            <div className="space-y-4">
              {renderListToolbar('Add Work', 'Search development works...', () => {
                setEditingId(null);
                setWorkForm(EMPTY_WORK);
                setFormOpen((v) => !v);
              })}

              <div className={`gp-accordion ${formOpen && !editingId ? 'is-open' : ''}`}>
                <div className="gp-accordion-inner">
                  <form onSubmit={saveWork} className="gp-card p-5 space-y-4 mb-1">
                    <h2 className="text-sm font-bold text-[#0F2B5B]">New Development Work</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input required placeholder="Work Title (English) *" className={inputCls} value={workForm.title_en} onChange={(e) => setWorkForm({ ...workForm, title_en: e.target.value })} />
                      <input placeholder="Work Title (Marathi)" className={inputCls} value={workForm.title_mr} onChange={(e) => setWorkForm({ ...workForm, title_mr: e.target.value })} />
                      <select className={inputCls} value={workForm.status} onChange={(e) => setWorkForm({ ...workForm, status: e.target.value as WorkStatus })}>
                        {(Object.keys(WORK_STATUS_LABELS) as WorkStatus[]).map((s) => (
                          <option key={s} value={s}>{WORK_STATUS_LABELS[s].en} / {WORK_STATUS_LABELS[s].mr}</option>
                        ))}
                      </select>
                      <input type="number" placeholder="Ward Number" className={inputCls} value={workForm.ward_number} onChange={(e) => setWorkForm({ ...workForm, ward_number: e.target.value })} />
                      <input type="number" placeholder="Sanctioned Year (e.g. 2025)" className={inputCls} value={workForm.sanctioned_year} onChange={(e) => setWorkForm({ ...workForm, sanctioned_year: e.target.value })} />
                      <input placeholder="Implementing Agency" className={inputCls} value={workForm.implementing_agency_en} onChange={(e) => setWorkForm({ ...workForm, implementing_agency_en: e.target.value })} />
                      <textarea rows={2} placeholder="Description (English)" className={inputCls} value={workForm.description_en} onChange={(e) => setWorkForm({ ...workForm, description_en: e.target.value })} />
                      <textarea rows={2} placeholder="Description (Marathi)" className={inputCls} value={workForm.description_mr} onChange={(e) => setWorkForm({ ...workForm, description_mr: e.target.value })} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          {workForm.before_photo_url ? 'Before Ready' : 'Before Photo'}
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl }) => setWorkForm((p) => ({ ...p, before_photo_url: publicUrl })))} />
                        </label>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          {workForm.after_photo_url ? 'After Ready' : 'After Photo'}
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl }) => setWorkForm((p) => ({ ...p, after_photo_url: publicUrl })))} />
                        </label>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                          <Upload className="h-3.5 w-3.5" />
                          {workForm.pdf_filename ? `PDF: ${workForm.pdf_filename}` : 'Attach PDF'}
                          <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl, storagePath, filename }) => setWorkForm((p) => ({ ...p, pdf_url: publicUrl, pdf_storage_path: storagePath, pdf_filename: filename })))} />
                        </label>
                        <label className="inline-flex items-center gap-1.5">
                          <input type="checkbox" checked={workForm.published} onChange={(e) => setWorkForm({ ...workForm, published: e.target.checked })} />
                          Publish
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-50">Cancel</button>
                        <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#0F2B5B] hover:bg-[#091D3F] text-white disabled:opacity-60">Save Work</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filteredWorks.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No development works added yet.</p>
                ) : (
                  filteredWorks.map((w) => {
                    const isEditingRow = editingId === w.id;
                    return (
                      <div
                        key={w.id}
                        className={`transition-colors duration-200 ${isEditingRow ? 'bg-[#F8FAFC] border-l-3 border-l-[#0F2B5B]' : 'hover:bg-slate-50/70'}`}
                      >
                        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">{w.title_en}</p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {WORK_STATUS_LABELS[w.status].en}
                              {w.ward_number != null ? ` · Ward ${w.ward_number}` : ''}
                              {w.sanctioned_year != null ? ` · ${w.sanctioned_year}` : ''}
                            </p>
                          </div>
                          {renderRowActions({
                            id: w.id,
                            table: 'development_works',
                            published: w.published,
                            storagePath: w.pdf_storage_path,
                            label: w.title_en,
                            isEditing: isEditingRow,
                            onEdit: () => {
                              if (isEditingRow) {
                                setEditingId(null);
                                return;
                              }
                              setFormOpen(false);
                              setEditingId(w.id);
                              setWorkForm({
                                title_en: w.title_en,
                                title_mr: w.title_mr || '',
                                category_en: w.category_en || '',
                                category_mr: w.category_mr || '',
                                ward_number: w.ward_number != null ? String(w.ward_number) : '',
                                status: w.status,
                                sanctioned_year: w.sanctioned_year != null ? String(w.sanctioned_year) : '',
                                implementing_agency_en: w.implementing_agency_en || '',
                                implementing_agency_mr: w.implementing_agency_mr || '',
                                description_en: w.description_en || '',
                                description_mr: w.description_mr || '',
                                before_photo_url: w.before_photo_url || '',
                                after_photo_url: w.after_photo_url || '',
                                pdf_url: w.pdf_url || '',
                                pdf_storage_path: w.pdf_storage_path || '',
                                pdf_filename: w.pdf_filename || '',
                                published: w.published,
                              });
                            },
                          })}
                        </div>

                        <div className={`gp-accordion ${isEditingRow ? 'is-open' : ''}`}>
                          <div className="gp-accordion-inner">
                            <form onSubmit={saveWork} className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-3.5">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <input required placeholder="Work Title (English) *" className={inputCls} value={workForm.title_en} onChange={(e) => setWorkForm({ ...workForm, title_en: e.target.value })} />
                                <input placeholder="Work Title (Marathi)" className={inputCls} value={workForm.title_mr} onChange={(e) => setWorkForm({ ...workForm, title_mr: e.target.value })} />
                                <select className={inputCls} value={workForm.status} onChange={(e) => setWorkForm({ ...workForm, status: e.target.value as WorkStatus })}>
                                  {(Object.keys(WORK_STATUS_LABELS) as WorkStatus[]).map((s) => (
                                    <option key={s} value={s}>{WORK_STATUS_LABELS[s].en} / {WORK_STATUS_LABELS[s].mr}</option>
                                  ))}
                                </select>
                                <input type="number" placeholder="Ward Number" className={inputCls} value={workForm.ward_number} onChange={(e) => setWorkForm({ ...workForm, ward_number: e.target.value })} />
                                <input type="number" placeholder="Sanctioned Year (e.g. 2025)" className={inputCls} value={workForm.sanctioned_year} onChange={(e) => setWorkForm({ ...workForm, sanctioned_year: e.target.value })} />
                                <input placeholder="Implementing Agency" className={inputCls} value={workForm.implementing_agency_en} onChange={(e) => setWorkForm({ ...workForm, implementing_agency_en: e.target.value })} />
                                <textarea rows={2} placeholder="Description (English)" className={inputCls} value={workForm.description_en} onChange={(e) => setWorkForm({ ...workForm, description_en: e.target.value })} />
                                <textarea rows={2} placeholder="Description (Marathi)" className={inputCls} value={workForm.description_mr} onChange={(e) => setWorkForm({ ...workForm, description_mr: e.target.value })} />
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                                <div className="flex flex-wrap items-center gap-3">
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                                    <Upload className="h-3.5 w-3.5" />
                                    {workForm.before_photo_url ? 'Before Ready' : 'Before Photo'}
                                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl }) => setWorkForm((p) => ({ ...p, before_photo_url: publicUrl })))} />
                                  </label>
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                                    <Upload className="h-3.5 w-3.5" />
                                    {workForm.after_photo_url ? 'After Ready' : 'After Photo'}
                                    <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl }) => setWorkForm((p) => ({ ...p, after_photo_url: publicUrl })))} />
                                  </label>
                                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                                    <Upload className="h-3.5 w-3.5" />
                                    {workForm.pdf_filename ? `PDF: ${workForm.pdf_filename}` : 'Attach PDF'}
                                    <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUploadSingle('works', e.target.files?.[0], ({ publicUrl, storagePath, filename }) => setWorkForm((p) => ({ ...p, pdf_url: publicUrl, pdf_storage_path: storagePath, pdf_filename: filename })))} />
                                  </label>
                                  <label className="inline-flex items-center gap-1.5">
                                    <input type="checkbox" checked={workForm.published} onChange={(e) => setWorkForm({ ...workForm, published: e.target.checked })} />
                                    Publish
                                  </label>
                                </div>
                                <div className="flex gap-2">
                                  <button type="button" onClick={() => setEditingId(null)} className="px-3 py-1.5 rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50">Cancel</button>
                                  <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#1B6B3A] hover:bg-[#15572f] text-white disabled:opacity-60">{busy ? 'Saving...' : 'Save Changes'}</button>
                                </div>
                              </div>
                            </form>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* PAGE PDF DOCUMENTS */}
          {tab === 'documents' && (
            <div className="space-y-4">
              {renderListToolbar('Attach PDF', 'Search documents...', () => {
                setDocForm(EMPTY_DOC);
                setFormOpen((v) => !v);
              })}

              {formOpen && (
                <form onSubmit={saveDocument} className="gp-card gp-animate-scale p-5 space-y-4">
                  <h2 className="text-sm font-bold text-[#0F2B5B]">Attach Official PDF to a Page</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <select className={inputCls} value={docForm.page_slug} onChange={(e) => setDocForm({ ...docForm, page_slug: e.target.value as PageSlug })}>
                      {(Object.keys(PAGE_SLUG_LABELS) as PageSlug[]).map((slug) => (
                        <option key={slug} value={slug}>{PAGE_SLUG_LABELS[slug].en}</option>
                      ))}
                    </select>
                    <input type="date" className={inputCls} value={docForm.document_date} onChange={(e) => setDocForm({ ...docForm, document_date: e.target.value })} />
                    <input required placeholder="Document Title (English) *" className={inputCls} value={docForm.title_en} onChange={(e) => setDocForm({ ...docForm, title_en: e.target.value })} />
                    <input placeholder="Document Title (Marathi)" className={inputCls} value={docForm.title_mr} onChange={(e) => setDocForm({ ...docForm, title_mr: e.target.value })} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-md cursor-pointer hover:bg-slate-50">
                        <Upload className="h-3.5 w-3.5" />
                        {docForm.filename ? `${docForm.filename} (${formatBytes(docForm.file_size_bytes)})` : 'Choose PDF *'}
                        <input type="file" accept="application/pdf" className="hidden" onChange={(e) => handleUploadSingle('documents', e.target.files?.[0], ({ publicUrl, storagePath, filename, size }) => setDocForm((p) => ({ ...p, pdf_url: publicUrl, storage_path: storagePath, filename, file_size_bytes: size })))} />
                      </label>
                      <label className="inline-flex items-center gap-1.5">
                        <input type="checkbox" checked={docForm.published} onChange={(e) => setDocForm({ ...docForm, published: e.target.checked })} />
                        Publish
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 rounded border border-slate-300 text-slate-700">Cancel</button>
                      <button type="submit" disabled={busy} className="px-4 py-1.5 font-semibold rounded bg-[#0F2B5B] text-white">Attach PDF</button>
                    </div>
                  </div>
                </form>
              )}

              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filteredDocs.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500 text-center">No PDF documents attached yet.</p>
                ) : (
                  filteredDocs.map((d) => (
                    <div key={d.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{d.title_en}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {PAGE_SLUG_LABELS[d.page_slug].en} · {formatBytes(d.file_size_bytes)}
                        </p>
                      </div>
                      {renderRowActions({
                        id: d.id,
                        table: 'page_documents',
                        published: d.published,
                        storagePath: d.storage_path,
                        label: d.title_en,
                      })}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Dismissible Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 gp-animate-scale max-w-sm rounded-lg shadow-lg border px-4 py-3 flex items-center gap-3 text-sm ${
            toast.kind === 'ok'
              ? 'bg-[#091D3F] border-[#1B6B3A] text-white'
              : 'bg-red-900 border-red-700 text-white'
          }`}
        >
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="text-white/75 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
