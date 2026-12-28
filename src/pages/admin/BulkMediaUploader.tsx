import React, { useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertTriangle,
  CheckCircle2,
  FileArchive,
  FolderOpen,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  PROJECT_ID,
  STORAGE_BUCKET,
  type GalleryCategory,
  type GalleryPhoto,
} from '../../types/database';
import { GALLERY_CATEGORY_LABELS, formatBytes } from '../../lib/i18n';
import {
  getCloudinaryFolder,
  isCloudinaryConfigured,
  mimeFromExtension,
  sanitizeExtension,
  supabase,
  uploadClientAsset,
  validateUploadFile,
} from '../../lib/supabase';

interface QueuedFile {
  id: string;
  originalName: string;
  titleEn: string;
  titleMr: string;
  descriptionEn: string;
  descriptionMr: string;
  takenDate: string;
  previewUrl: string;
  blob: Blob;
  size: number;
  ext: string;
  mime: string;
  status: 'ready' | 'uploading' | 'done' | 'error' | 'duplicate';
  error?: string;
}

const MAX_ZIP_FILES = 100;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function normalizeTitle(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function titleFromFilename(filename: string): string {
  const base = filename.split('/').pop() || filename;
  const withoutExt = base.replace(/\.[^.]+$/, '');
  const cleaned = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Village Photograph';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function isSafeZipEntryPath(entryPath: string): boolean {
  if (!entryPath) return false;
  if (entryPath.includes('..') || entryPath.startsWith('/') || entryPath.includes('\\')) return false;
  const lower = entryPath.toLowerCase();
  if (lower.startsWith('__macosx/') || lower.includes('/__macosx/') || lower.endsWith('.ds_store')) {
    return false;
  }
  return true;
}

export function BulkMediaUploader({
  existingPhotos = [],
  onUploaded,
}: {
  existingPhotos?: GalleryPhoto[];
  onUploaded: () => Promise<void>;
}) {
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [category, setCategory] = useState<GalleryCategory>('village');
  const [defaultDate, setDefaultDate] = useState<string>(todayIso);
  const [defaultDescEn, setDefaultDescEn] = useState('');
  const [defaultDescMr, setDefaultDescMr] = useState('');
  // Default to TRUE so uploaded photos immediately appear on the public Gallery page.
  const [publishImmediately, setPublishImmediately] = useState(true);
  const [compressImages, setCompressImages] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filesInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const existingTitleSet = useMemo(() => {
    const set = new Set<string>();
    for (const p of existingPhotos) {
      const norm = normalizeTitle(p.title_en);
      if (norm && norm !== 'village photograph') {
        set.add(norm);
      }
    }
    return set;
  }, [existingPhotos]);

  const registerPreviewUrl = (blob: Blob): string => {
    if (!blob.type.startsWith('image/')) return '';
    const url = URL.createObjectURL(blob);
    previewUrlsRef.current.push(url);
    return url;
  };

  const buildQueuedItem = (params: {
    originalName: string;
    blob: Blob;
    ext: string;
    mime: string;
    valid: boolean;
    error?: string;
    seenSignatures: Set<string>;
    seenTitles: Set<string>;
  }): QueuedFile => {
    const titleEn = titleFromFilename(params.originalName);
    const normTitle = normalizeTitle(titleEn);
    const sig = `${params.originalName.toLowerCase()}::${params.blob.size}`;

    let status: QueuedFile['status'] = params.valid ? 'ready' : 'error';
    let error = params.error;

    if (params.valid) {
      if (params.seenSignatures.has(sig)) {
        status = 'duplicate';
        error = 'Duplicate in this upload queue (skipped).';
      } else if (normTitle && normTitle !== 'village photograph' && (existingTitleSet.has(normTitle) || params.seenTitles.has(normTitle))) {
        status = 'duplicate';
        error = 'Matches an existing photo title in the gallery (skipped).';
      } else {
        params.seenSignatures.add(sig);
        if (normTitle && normTitle !== 'village photograph') {
          params.seenTitles.add(normTitle);
        }
      }
    }

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      originalName: params.originalName,
      titleEn,
      titleMr: '',
      descriptionEn: defaultDescEn,
      descriptionMr: defaultDescMr,
      takenDate: defaultDate || todayIso(),
      previewUrl: params.valid ? registerPreviewUrl(params.blob) : '',
      blob: params.blob,
      size: params.blob.size,
      ext: params.ext,
      mime: params.mime,
      status,
      error,
    };
  };

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setFeedback(null);

    const seenSignatures = new Set(queue.map((q) => `${q.originalName.toLowerCase()}::${q.size}`));
    const seenTitles = new Set(
      queue
        .filter((q) => q.status === 'ready')
        .map((q) => normalizeTitle(q.titleEn))
        .filter((t) => t && t !== 'village photograph')
    );

    const additions: QueuedFile[] = [];
    for (const file of Array.from(fileList)) {
      const check = validateUploadFile(file, file.name);
      if (!check.ok) {
        additions.push(
          buildQueuedItem({
            originalName: file.name,
            blob: file,
            ext: check.ext,
            mime: check.mime,
            valid: false,
            error: check.error,
            seenSignatures,
            seenTitles,
          })
        );
        continue;
      }
      if (check.mime === 'application/pdf') {
        additions.push(
          buildQueuedItem({
            originalName: file.name,
            blob: file,
            ext: check.ext,
            mime: check.mime,
            valid: false,
            error: 'PDFs should be uploaded inside Notices, Development Works, or Page PDF Documents.',
            seenSignatures,
            seenTitles,
          })
        );
        continue;
      }
      additions.push(
        buildQueuedItem({
          originalName: file.name,
          blob: file,
          ext: check.ext,
          mime: check.mime,
          valid: true,
          seenSignatures,
          seenTitles,
        })
      );
    }

    setQueue((prev) => [...prev, ...additions]);
  };

  const handleZipSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const zipFile = e.target.files?.[0];
    e.target.value = '';
    if (!zipFile) return;
    setExtracting(true);
    setFeedback(null);

    try {
      const zip = await JSZip.loadAsync(zipFile);
      const entries = Object.values(zip.files).filter(
        (entry) => !entry.dir && isSafeZipEntryPath(entry.name)
      );

      if (entries.length === 0) {
        setFeedback('No image files were found inside the ZIP archive.');
        setExtracting(false);
        return;
      }

      const seenSignatures = new Set(queue.map((q) => `${q.originalName.toLowerCase()}::${q.size}`));
      const seenTitles = new Set(
        queue
          .filter((q) => q.status === 'ready')
          .map((q) => normalizeTitle(q.titleEn))
          .filter((t) => t && t !== 'village photograph')
      );

      const capped = entries.slice(0, MAX_ZIP_FILES);
      const additions: QueuedFile[] = [];

      for (const entry of capped) {
        const ext = sanitizeExtension(entry.name);
        if (!['jpg', 'png', 'webp'].includes(ext)) {
          continue;
        }
        const mime = mimeFromExtension(ext);
        const rawBlob = await entry.async('blob');
        const typedBlob = new Blob([rawBlob], { type: mime });
        const check = validateUploadFile(typedBlob, entry.name);
        const originalName = entry.name.split('/').pop() || entry.name;

        additions.push(
          buildQueuedItem({
            originalName,
            blob: typedBlob,
            ext,
            mime,
            valid: check.ok,
            error: check.error,
            seenSignatures,
            seenTitles,
          })
        );
      }

      if (additions.length === 0) {
        setFeedback('No valid JPG, PNG, or WEBP photos were found in that ZIP file.');
      } else {
        setQueue((prev) => [...prev, ...additions]);
        const dupCount = additions.filter((a) => a.status === 'duplicate').length;
        if (entries.length > MAX_ZIP_FILES) {
          setFeedback(`Extracted the first ${MAX_ZIP_FILES} entries (${dupCount} duplicate(s) skipped).`);
        } else if (dupCount > 0) {
          setFeedback(`Extracted ${additions.length} photo(s) from ZIP archive. ${dupCount} duplicate(s) were automatically flagged and skipped.`);
        } else {
          setFeedback(`Extracted ${additions.length} photo(s) from ZIP archive. Review titles, descriptions, and date below before uploading.`);
        }
      }
    } catch {
      setFeedback('Could not read the ZIP file. Ensure it is a standard unencrypted .zip archive.');
    } finally {
      setExtracting(false);
    }
  };

  const applyDefaultsToReady = () => {
    setQueue((prev) =>
      prev.map((q) =>
        q.status === 'ready'
          ? {
              ...q,
              takenDate: defaultDate || todayIso(),
              descriptionEn: defaultDescEn,
              descriptionMr: defaultDescMr,
            }
          : q
      )
    );
    setFeedback('Applied the default date and descriptions to all ready photos in the queue.');
  };

  const removeQueueItem = (id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        previewUrlsRef.current = previewUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((q) => q.id !== id);
    });
  };

  const clearQueue = () => {
    previewUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    previewUrlsRef.current = [];
    setQueue([]);
  };

  const handleUploadAll = async () => {
    if (!supabase) {
      setFeedback('Supabase is not configured yet.');
      return;
    }
    const readyItems = queue.filter((item) => item.status === 'ready');
    if (readyItems.length === 0) return;

    setUploading(true);
    setFeedback(null);
    let successCount = 0;

    for (const item of readyItems) {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading', error: undefined } : q))
      );

      try {
        const { publicUrl, storagePath } = await uploadClientAsset({
          folder: 'gallery',
          galleryCategory: category,
          file: item.blob,
          originalName: item.originalName,
          compress: compressImages,
        });

        const { error: insertError } = await supabase.from('gallery_photos').insert({
          project_id: PROJECT_ID,
          title_en: item.titleEn.trim() || 'Village Photograph',
          title_mr: item.titleMr.trim() || null,
          description_en: item.descriptionEn.trim() || null,
          description_mr: item.descriptionMr.trim() || null,
          taken_date: item.takenDate || todayIso(),
          category,
          image_url: publicUrl,
          storage_path: storagePath,
          published: publishImmediately,
          is_featured: false,
        });

        if (insertError) {
          throw new Error(insertError.message);
        }

        successCount += 1;
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: 'done' } : q))
        );
      } catch (err) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? { ...q, status: 'error', error: err instanceof Error ? err.message : 'Upload failed' }
              : q
          )
        );
      }
    }

    setUploading(false);
    if (successCount > 0) {
      const storageLabel = isCloudinaryConfigured
        ? `Cloudinary (${getCloudinaryFolder('gallery', category)}/)`
        : `${STORAGE_BUCKET}/${PROJECT_ID}/gallery/`;
      setFeedback(
        `Uploaded ${successCount} photo(s) to ${storageLabel}${
          publishImmediately ? ' and published them live on the Gallery page.' : ' as Draft.'
        }`
      );
      await onUploaded();
    }
  };

  const readyCount = queue.filter((q) => q.status === 'ready').length;
  const dupCount = queue.filter((q) => q.status === 'duplicate').length;

  return (
    <div className="bg-white border border-slate-200 rounded-md p-6 space-y-5">
      <div>
        <h3 className="text-base font-semibold text-[#0F2B5B]">
          Upload Photos (Single, Multiple, Folder, or ZIP)
        </h3>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          Set category, default date (defaults to today), and description below. Duplicate filenames/titles are automatically skipped.
          {isCloudinaryConfigured && (
            <>
              {' '}Destination:{' '}
              <span className="font-mono text-[11px] text-[#0F2B5B]">
                {getCloudinaryFolder('gallery', category)}/
              </span>
            </>
          )}
        </p>
      </div>

      {/* Default metadata applied to queued photos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 border-t border-slate-200 pt-4 text-xs">
        <div>
          <label htmlFor="bulk-cat" className="block font-medium text-slate-700 mb-1">
            Gallery Category
          </label>
          <select
            id="bulk-cat"
            value={category}
            onChange={(e) => setCategory(e.target.value as GalleryCategory)}
            className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
          >
            {(Object.keys(GALLERY_CATEGORY_LABELS) as GalleryCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {GALLERY_CATEGORY_LABELS[cat].en} / {GALLERY_CATEGORY_LABELS[cat].mr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bulk-date" className="block font-medium text-slate-700 mb-1">
            Default Date
          </label>
          <input
            id="bulk-date"
            type="date"
            value={defaultDate}
            onChange={(e) => setDefaultDate(e.target.value)}
            className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
          />
        </div>

        <div>
          <label htmlFor="bulk-desc-en" className="block font-medium text-slate-700 mb-1">
            Default Description (English)
          </label>
          <input
            id="bulk-desc-en"
            type="text"
            value={defaultDescEn}
            onChange={(e) => setDefaultDescEn(e.target.value)}
            placeholder="Optional description for batch"
            className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
          />
        </div>

        <div>
          <label htmlFor="bulk-desc-mr" className="block font-medium text-slate-700 mb-1">
            Default Description (Marathi)
          </label>
          <input
            id="bulk-desc-mr"
            type="text"
            value={defaultDescMr}
            onChange={(e) => setDefaultDescMr(e.target.value)}
            placeholder="ऐच्छिक मराठी वर्णन"
            className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => filesInputRef.current?.click()}
            disabled={uploading || extracting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Select Photos
          </button>

          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            disabled={uploading || extracting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white text-[#0F2B5B] border border-slate-300 rounded hover:border-[#0F2B5B] disabled:opacity-50"
          >
            <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Select Folder
          </button>

          <button
            type="button"
            onClick={() => zipInputRef.current?.click()}
            disabled={uploading || extracting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#1B6B3A] text-white rounded hover:bg-[#15572f] disabled:opacity-50"
          >
            <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
            {extracting ? 'Extracting ZIP...' : 'Extract & Upload ZIP'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={compressImages}
              onChange={(e) => setCompressImages(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Optimize large images (max 1600px)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-medium text-[#0F2B5B]">
            <input
              type="checkbox"
              checked={publishImmediately}
              onChange={(e) => setPublishImmediately(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Publish live immediately</span>
          </label>
        </div>

        <input
          ref={filesInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          webkitdirectory=""
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={zipInputRef}
          type="file"
          accept=".zip,application/zip"
          className="hidden"
          onChange={handleZipSelect}
        />
      </div>

      {feedback && (
        <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-3 py-2">
          {feedback}
        </p>
      )}

      {queue.length > 0 && (
        <div className="space-y-3 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-slate-700 tabular-nums">
              Queue: {queue.length} file(s) · {readyCount} ready
              {dupCount > 0 ? ` · ${dupCount} duplicate(s) skipped` : ''}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {readyCount > 0 && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={applyDefaultsToReady}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#0F2B5B] border border-slate-300 rounded hover:border-[#0F2B5B] disabled:opacity-40"
                >
                  Apply defaults to all
                </button>
              )}
              <button
                type="button"
                disabled={uploading}
                onClick={clearQueue}
                className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 disabled:opacity-40"
              >
                Clear list
              </button>
              <button
                type="button"
                disabled={uploading || readyCount === 0}
                onClick={handleUploadAll}
                className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42] disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : `Upload ${readyCount} photo(s)`}
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto border border-slate-200 rounded divide-y divide-slate-200">
            {queue.map((item) => (
              <div
                key={item.id}
                className={`p-3 flex flex-col gap-2 text-xs ${
                  item.status === 'duplicate' ? 'bg-amber-50/60' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  {item.previewUrl ? (
                    <img
                      src={item.previewUrl}
                      alt={item.titleEn}
                      className="h-14 w-20 object-cover rounded border border-slate-200 shrink-0 bg-slate-100"
                    />
                  ) : (
                    <div className="h-14 w-20 rounded border border-slate-200 shrink-0 bg-slate-100 flex items-center justify-center text-[10px] text-slate-400">
                      No preview
                    </div>
                  )}

                  <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={item.titleEn}
                      disabled={item.status !== 'ready'}
                      onChange={(e) =>
                        setQueue((prev) =>
                          prev.map((q) => (q.id === item.id ? { ...q, titleEn: e.target.value } : q))
                        )
                      }
                      placeholder="Title (English)"
                      className="px-2 py-1 border border-slate-300 rounded disabled:bg-slate-50"
                      aria-label={`Title in English for ${item.originalName}`}
                    />
                    <input
                      type="text"
                      value={item.titleMr}
                      disabled={item.status !== 'ready'}
                      onChange={(e) =>
                        setQueue((prev) =>
                          prev.map((q) => (q.id === item.id ? { ...q, titleMr: e.target.value } : q))
                        )
                      }
                      placeholder="शीर्षक (Marathi)"
                      className="px-2 py-1 border border-slate-300 rounded disabled:bg-slate-50"
                      aria-label={`Title in Marathi for ${item.originalName}`}
                    />
                    <input
                      type="date"
                      value={item.takenDate}
                      disabled={item.status !== 'ready'}
                      onChange={(e) =>
                        setQueue((prev) =>
                          prev.map((q) => (q.id === item.id ? { ...q, takenDate: e.target.value } : q))
                        )
                      }
                      className="px-2 py-1 border border-slate-300 rounded disabled:bg-slate-50"
                      aria-label={`Date for ${item.originalName}`}
                    />
                    <input
                      type="text"
                      value={item.descriptionEn}
                      disabled={item.status !== 'ready'}
                      onChange={(e) =>
                        setQueue((prev) =>
                          prev.map((q) => (q.id === item.id ? { ...q, descriptionEn: e.target.value } : q))
                        )
                      }
                      placeholder="Description (English)"
                      className="px-2 py-1 border border-slate-300 rounded disabled:bg-slate-50 sm:col-span-1 lg:col-span-2"
                      aria-label={`Description in English for ${item.originalName}`}
                    />
                    <input
                      type="text"
                      value={item.descriptionMr}
                      disabled={item.status !== 'ready'}
                      onChange={(e) =>
                        setQueue((prev) =>
                          prev.map((q) => (q.id === item.id ? { ...q, descriptionMr: e.target.value } : q))
                        )
                      }
                      placeholder="वर्णन (Marathi)"
                      className="px-2 py-1 border border-slate-300 rounded disabled:bg-slate-50"
                      aria-label={`Description in Marathi for ${item.originalName}`}
                    />
                  </div>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => removeQueueItem(item.id)}
                    className="h-7 w-7 rounded border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-700 hover:border-red-300 shrink-0 disabled:opacity-40"
                    aria-label={`Remove ${item.originalName}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pl-0 sm:pl-[92px]">
                  <span className="text-slate-500 truncate max-w-xs">
                    {item.originalName} · <span className="tabular-nums">{formatBytes(item.size)}</span>
                  </span>
                  <span className="shrink-0 inline-flex items-center gap-1 font-medium">
                    {item.status === 'done' && (
                      <span className="text-[#1B6B3A] inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                      </span>
                    )}
                    {item.status === 'uploading' && <span className="text-[#0F2B5B]">Uploading...</span>}
                    {item.status === 'ready' && <span className="text-slate-600">Ready</span>}
                    {item.status === 'duplicate' && (
                      <span className="text-amber-700 inline-flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> {item.error || 'Duplicate skipped'}
                      </span>
                    )}
                    {item.status === 'error' && (
                      <span className="text-red-700 inline-flex items-center gap-1" title={item.error}>
                        <XCircle className="h-3.5 w-3.5" /> {item.error || 'Error'}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
