import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  PROJECT_ID,
  type AdminUser,
  type DevelopmentWork,
  type ElectedMember,
  type FontScale,
  type GalleryPhoto,
  type Language,
  type Notice,
  type PageDocument,
  type SiteSettings,
  type StaffEmployee,
  type Ward,
} from '../types/database';
import {
  VERIFIED_MEMBERS,
  VERIFIED_SITE_SETTINGS,
  VERIFIED_STAFF,
  VERIFIED_WARDS,
} from '../data/verifiedRecords';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  fontScale: FontScale;
  setFontScale: (scale: FontScale) => void;
  supabaseReady: boolean;
  loading: boolean;
  dataError: string | null;
  settings: SiteSettings;
  wards: Ward[];
  members: ElectedMember[];
  staff: StaffEmployee[];
  gallery: GalleryPhoto[];
  notices: Notice[];
  works: DevelopmentWork[];
  documents: PageDocument[];
  refreshData: () => Promise<void>;
  session: Session | null;
  adminUser: AdminUser | null;
  authLoading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LANG_KEY = `${PROJECT_ID}:lang`;
const SCALE_KEY = `${PROJECT_ID}:font-scale`;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'mr' ? 'mr' : 'en';
  });

  const [fontScale, setFontScaleState] = useState<FontScale>(() => {
    const saved = localStorage.getItem(SCALE_KEY);
    return saved === 'large' || saved === 'xlarge' ? saved : 'normal';
  });

  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataError, setDataError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(VERIFIED_SITE_SETTINGS);
  const [wards, setWards] = useState<Ward[]>(VERIFIED_WARDS);
  const [members, setMembers] = useState<ElectedMember[]>(VERIFIED_MEMBERS);
  const [staff, setStaff] = useState<StaffEmployee[]>(VERIFIED_STAFF);
  const [gallery, setGallery] = useState<GalleryPhoto[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [works, setWorks] = useState<DevelopmentWork[]>([]);
  const [documents, setDocuments] = useState<PageDocument[]>([]);

  const [session, setSession] = useState<Session | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, []);

  const setFontScale = useCallback((scale: FontScale) => {
    setFontScaleState(scale);
    localStorage.setItem(SCALE_KEY, scale);
    document.documentElement.style.fontSize =
      scale === 'xlarge' ? '18px' : scale === 'large' ? '17px' : '16px';
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.style.fontSize =
      fontScale === 'xlarge' ? '18px' : fontScale === 'large' ? '17px' : '16px';
  }, [language, fontScale]);

  const loadAdminProfile = useCallback(async (userId: string) => {
    if (!supabase) {
      setAdminUser(null);
      return;
    }
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id, email, full_name, role, is_active, created_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data || !data.is_active) {
      setAdminUser(null);
      return;
    }
    setAdminUser(data as AdminUser);
  }, []);

  const refreshData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setDataError(null);
    try {
      const [
        settingsRes,
        wardsRes,
        membersRes,
        staffRes,
        galleryRes,
        noticesRes,
        worksRes,
        docsRes,
      ] = await Promise.all([
        supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('wards').select('*').order('ward_number', { ascending: true }),
        supabase.from('elected_members').select('*').order('sort_order', { ascending: true }).order('name_en', { ascending: true }),
        supabase.from('staff_employees').select('*').order('sort_order', { ascending: true }).order('name_en', { ascending: true }),
        supabase.from('gallery_photos').select('*').order('is_featured', { ascending: false }).order('taken_date', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }),
        supabase.from('notices').select('*').order('is_featured', { ascending: false }).order('notice_date', { ascending: false }),
        supabase.from('development_works').select('*').order('sort_order', { ascending: true }).order('sanctioned_year', { ascending: false, nullsFirst: false }),
        supabase.from('page_documents').select('*').order('document_date', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }),
      ]);

      if (settingsRes.data) {
        const raw = settingsRes.data as Partial<SiteSettings>;
        setSettings({
          ...VERIFIED_SITE_SETTINGS,
          ...raw,
          establishment_date: raw.establishment_date || VERIFIED_SITE_SETTINGS.establishment_date,
          facebook_url: raw.facebook_url || VERIFIED_SITE_SETTINGS.facebook_url,
          twitter_url: raw.twitter_url || VERIFIED_SITE_SETTINGS.twitter_url,
          instagram_url: raw.instagram_url || VERIFIED_SITE_SETTINGS.instagram_url,
          youtube_url: raw.youtube_url || VERIFIED_SITE_SETTINGS.youtube_url,
          facilities_json: Array.isArray(raw.facilities_json) ? raw.facilities_json : [],
        });
      }
      if (wardsRes.data && wardsRes.data.length > 0) {
        setWards(wardsRes.data as Ward[]);
      } else if (!wardsRes.error) {
        setWards(VERIFIED_WARDS);
      }
      if (membersRes.data && membersRes.data.length > 0) {
        setMembers(membersRes.data as ElectedMember[]);
      } else if (!membersRes.error) {
        setMembers(VERIFIED_MEMBERS);
      }
      if (staffRes.data && staffRes.data.length > 0) {
        setStaff(staffRes.data as StaffEmployee[]);
      } else if (!staffRes.error) {
        setStaff(VERIFIED_STAFF);
      }
      setGallery((galleryRes.data as GalleryPhoto[] | null) ?? []);
      setNotices((noticesRes.data as Notice[] | null) ?? []);
      setWorks((worksRes.data as DevelopmentWork[] | null) ?? []);
      setDocuments((docsRes.data as PageDocument[] | null) ?? []);

      const firstError = [
        settingsRes.error,
        wardsRes.error,
        membersRes.error,
        staffRes.error,
        galleryRes.error,
        noticesRes.error,
        worksRes.error,
        docsRes.error,
      ].find(Boolean);

      if (firstError) {
        setDataError(firstError.message);
      }
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to fetch records from Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session?.user?.id) {
        await loadAdminProfile(data.session.user.id);
      }
      if (active) setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!active) return;
      setSession(newSession);
      if (newSession?.user?.id) {
        await loadAdminProfile(newSession.user.id);
      } else {
        setAdminUser(null);
      }
      await refreshData();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadAdminProfile, refreshData]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { error: 'Supabase is not configured yet.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      return { error: error.message };
    }
    if (data.user?.id) {
      const { data: adminRow } = await supabase
        .from('admin_users')
        .select('user_id, email, full_name, role, is_active, created_at')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (!adminRow || !adminRow.is_active) {
        await supabase.auth.signOut();
        return { error: 'This account is not authorized as an active Gram Panchayat administrator.' };
      }
      setAdminUser(adminRow as AdminUser);
    }
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setAdminUser(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      setLanguage,
      fontScale,
      setFontScale,
      supabaseReady: isSupabaseConfigured,
      loading,
      dataError,
      settings,
      wards,
      members,
      staff,
      gallery,
      notices,
      works,
      documents,
      refreshData,
      session,
      adminUser,
      authLoading,
      isAdmin: Boolean(session && adminUser && adminUser.is_active),
      signIn,
      signOut,
    }),
    [
      language,
      setLanguage,
      fontScale,
      setFontScale,
      loading,
      dataError,
      settings,
      wards,
      members,
      staff,
      gallery,
      notices,
      works,
      documents,
      refreshData,
      session,
      adminUser,
      authLoading,
      signIn,
      signOut,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
