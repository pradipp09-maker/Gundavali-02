import React, { useRef, useState } from 'react';
import JSZip from 'jszip';
import { CheckCircle2, FileArchive, FolderOpen, Upload, XCircle } from 'lucide-react';
import {
  PROJECT_ID,
  STORAGE_BUCKET,
  type GalleryCategory,
} from '../../types/database';
import { GALLERY_CATEGORY_LABELS, formatBytes } from '../../lib/i18n';
import {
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
  blob: Blob;
  size: number;
  ext: string;
  mime: string;
  status: 'ready' | 'uploading' | 'done' | 'error';
  error?: string;
}

const MAX_ZIP_FILES = 100;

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

export function BulkMediaUploader({ onUploaded }: { onUploaded: () => Promise<void> }) {
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [category, setCategory] = useState<GalleryCategory>('village');
  const [publishImmediately, setPublishImmediately] = useState(false);
  const [compressImages, setCompressImages] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filesInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setFeedback(null);
    const additions: QueuedFile[] = [];

    for (const file of Array.from(fileList)) {
      const check = validateUploadFile(file, file.name);
      if (!check.ok) {
        additions.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          originalName: file.name,
          titleEn: titleFromFilename(file.name),
          blob: file,
          size: file.size,
          ext: check.ext,
          mime: check.mime,
          status: 'error',
          error: check.error,
        });
        continue;
      }
      if (check.mime === 'application/pdf') {
        additions.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          originalName: file.name,
          titleEn: titleFromFilename(file.name),
          blob: file,
          size: file.size,
          ext: check.ext,
          mime: check.mime,
          status: 'error',
          error: 'PDFs should be uploaded inside Notices, Development Works, or Page PDF Documents.',
        });
        continue;
      }
      additions.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        originalName: file.name,
        titleEn: titleFromFilename(file.name),
        blob: file,
        size: file.size,
        ext: check.ext,
        mime: check.mime,
        status: 'ready',
      });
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

        additions.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          originalName: entry.name.split('/').pop() || entry.name,
          titleEn: titleFromFilename(entry.name),
          blob: typedBlob,
          size: typedBlob.size,
          ext,
          mime,
          status: check.ok ? 'ready' : 'error',
          error: check.error,
        });
      }

      if (additions.length === 0) {
        setFeedback('No valid JPG, PNG, or WEBP photos were found in that ZIP file.');
      } else {
        setQueue((prev) => [...prev, ...additions]);
        if (entries.length > MAX_ZIP_FILES) {
          setFeedback(`Extracted the first ${MAX_ZIP_FILES} entries to keep this upload batch manageable.`);
        } else {
          setFeedback(`Extracted ${additions.length} photo(s) from ZIP archive. Review titles below before uploading.`);
        }
      }
    } catch {
      setFeedback('Could not read the ZIP file. Ensure it is a standard unencrypted .zip archive.');
    } finally {
      setExtracting(false);
    }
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
          file: item.blob,
          originalName: item.originalName,
          compress: compressImages,
        });

        const { error: insertError } = await supabase.from('gallery_photos').insert({
          project_id: PROJECT_ID,
          title_en: item.titleEn.trim() || 'Village Photograph',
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
      setFeedback(`Uploaded ${successCount} photo(s) to ${STORAGE_BUCKET}/${PROJECT_ID}/gallery/.`);
      await onUploaded();
    }
  };

  const readyCount = queue.filter((q) => q.status === 'ready').length;

  return (
    <div className="bg-white border border-slate-200 rounded-md p-6 space-y-5">
      <div>
        <h3 className="text-base font-semibold text-[#0F2B5B]">
          Bulk Photo Uploader (Multiple Files, Folder, or ZIP)
        </h3>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
          Extracts ZIP files right inside your browser and uploads validated JPG, PNG, or WEBP photos directly to your isolated Supabase Storage bucket (<span className="font-mono">{STORAGE_BUCKET}/{PROJECT_ID}/gallery/</span>).
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => filesInputRef.current?.click()}
          disabled={uploading || extracting}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#0F2B5B] text-white rounded hover:bg-[#0A1F42] disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          Select Multiple Photos
        </button>

        <button
          type="button"
          onClick={() => folderInputRef.current?.click()}
          disabled={uploading || extracting}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white text-[#0F2B5B] border border-slate-300 rounded hover:border-[#0F2B5B] disabled:opacity-50"
        >
          <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Select Photo Folder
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200 pt-4 text-xs">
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

        <label className="flex items-center gap-2 pt-5 text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={compressImages}
            onChange={(e) => setCompressImages(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Auto-optimize large images (max 1600px)</span>
        </label>

        <label className="flex items-center gap-2 pt-5 text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={publishImmediately}
            onChange={(e) => setPublishImmediately(e.target.checked)}
            className="rounded border-slate-300"
          />
          <span>Publish immediately (otherwise save as Draft)</span>
        </label>
      </div>

      {feedback && (
        <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-3 py-2">
          {feedback}
        </p>
      )}

      {queue.length > 0 && (
        <div className="space-y-3 border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-semibold text-slate-700 tabular-nums">
              Queue: {queue.length} file(s) · {readyCount} ready
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => setQueue([])}
                className="text-xs text-slate-600 hover:text-slate-900 disabled:opacity-40"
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

          <div className="max-h-72 overflow-y-auto border border-slate-200 rounded divide-y divide-slate-200">
            {queue.map((item) => (
              <div key={item.id} className="px-3 py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs">
                <input
                  type="text"
                  value={item.titleEn}
                  disabled={item.status !== 'ready'}
                  onChange={(e) =>
                    setQueue((prev) =>
                      prev.map((q) => (q.id === item.id ? { ...q, titleEn: e.target.value } : q))
                    )
                  }
                  className="flex-1 px-2 py-1 border border-slate-300 rounded disabled:bg-slate-50"
                  aria-label={`Title for ${item.originalName}`}
                />
                <span className="text-slate-500 truncate max-w-[160px]">{item.originalName}</span>
                <span className="text-slate-500 tabular-nums shrink-0">{formatBytes(item.size)}</span>
                <span className="shrink-0 inline-flex items-center gap-1 font-medium">
                  {item.status === 'done' && (
                    <span className="text-[#1B6B3A] inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Uploaded
                    </span>
                  )}
                  {item.status === 'uploading' && <span className="text-[#0F2B5B]">Uploading...</span>}
                  {item.status === 'ready' && <span className="text-slate-600">Ready</span>}
                  {item.status === 'error' && (
                    <span className="text-red-700 inline-flex items-center gap-1" title={item.error}>
                      <XCircle className="h-3.5 w-3.5" /> {item.error || 'Error'}
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
