import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { PROJECT_ID, STORAGE_BUCKET } from '../types/database';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const hasRealConfig =
  supabaseUrl.length > 0 &&
  supabaseAnonKey.length > 0 &&
  !supabaseUrl.includes('YOUR-GUNDAVALI-PROJECT-REF') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY') &&
  supabaseUrl.startsWith('https://');

export const isSupabaseConfigured = hasRealConfig;

export const supabase: SupabaseClient | null = hasRealConfig
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_PDF_TYPES = ['application/pdf'] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

export function safeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function sanitizeExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  const ext = parts.length > 1 ? parts[parts.length - 1] : '';
  if (['jpg', 'jpeg', 'png', 'webp', 'pdf'].includes(ext)) {
    return ext === 'jpeg' ? 'jpg' : ext;
  }
  return '';
}

export function mimeFromExtension(ext: string): string {
  switch (ext.toLowerCase()) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'pdf':
      return 'application/pdf';
    default:
      return '';
  }
}

export function validateUploadFile(file: File | Blob, originalName: string): { ok: boolean; error?: string; mime: string; ext: string } {
  const ext = sanitizeExtension(originalName);
  const mime = file.type || mimeFromExtension(ext);
  if (!ext || !mime) {
    return { ok: false, error: `Unsupported file type: ${originalName}`, mime: '', ext: '' };
  }
  const isImage = (ALLOWED_IMAGE_TYPES as readonly string[]).includes(mime);
  const isPdf = (ALLOWED_PDF_TYPES as readonly string[]).includes(mime);
  if (!isImage && !isPdf) {
    return { ok: false, error: `Only JPG, PNG, WEBP images and PDF documents are allowed (${originalName}).`, mime, ext };
  }
  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: `Image exceeds 5 MB limit (${originalName}).`, mime, ext };
  }
  if (isPdf && file.size > MAX_PDF_BYTES) {
    return { ok: false, error: `PDF exceeds 15 MB limit (${originalName}).`, mime, ext };
  }
  return { ok: true, mime, ext };
}

export async function compressImageIfRequested(
  file: Blob,
  mime: string,
  maxDimension = 1600,
  quality = 0.82
): Promise<{ blob: Blob; mime: string; ext: string }> {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(mime)) {
    return { blob: file, mime, ext: 'pdf' };
  }
  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;
    if (width <= maxDimension && height <= maxDimension && file.size <= 750 * 1024) {
      bitmap.close();
      return {
        blob: file,
        mime,
        ext: mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg',
      };
    }
    if (width > maxDimension || height > maxDimension) {
      const ratio = Math.min(maxDimension / width, maxDimension / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return {
        blob: file,
        mime,
        ext: mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg',
      };
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const outMime = mime === 'image/png' ? 'image/webp' : 'image/jpeg';
    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), outMime, quality)
    );
    if (!outBlob || outBlob.size >= file.size) {
      return {
        blob: file,
        mime,
        ext: mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg',
      };
    }
    return {
      blob: outBlob,
      mime: outMime,
      ext: outMime === 'image/webp' ? 'webp' : 'jpg',
    };
  } catch {
    return {
      blob: file,
      mime,
      ext: mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg',
    };
  }
}

export async function uploadClientAsset(params: {
  folder: 'gallery' | 'members' | 'staff' | 'notices' | 'works' | 'documents' | 'branding';
  file: Blob;
  originalName: string;
  compress?: boolean;
}): Promise<{ publicUrl: string; storagePath: string }> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect storage.');
  }
  const check = validateUploadFile(params.file, params.originalName);
  if (!check.ok) {
    throw new Error(check.error || 'Invalid file.');
  }

  let uploadBlob: Blob = params.file;
  let uploadMime = check.mime;
  let uploadExt = check.ext;

  if (params.compress && (ALLOWED_IMAGE_TYPES as readonly string[]).includes(check.mime)) {
    const compressed = await compressImageIfRequested(params.file, check.mime);
    uploadBlob = compressed.blob;
    uploadMime = compressed.mime;
    uploadExt = compressed.ext;
  }

  const safeFolder = params.folder;
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  // Strictly isolated storage path scoped by Gundavali Project ID
  const storagePath = `${PROJECT_ID}/${safeFolder}/${uniqueId}.${uploadExt}`;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(storagePath, uploadBlob, {
    contentType: uploadMime,
    upsert: false,
    cacheControl: '3600',
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
  return { publicUrl: data.publicUrl, storagePath };
}
