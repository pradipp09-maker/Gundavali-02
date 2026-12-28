import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ImageOff,
  Loader2,
  X,
  ZoomIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, GALLERY_CATEGORY_LABELS, formatDate, localizedText } from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import type { GalleryCategory } from '../types/database';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { ImageSlot } from '../components/ImageSlot';

const CATEGORY_OPTIONS: Array<'all' | GalleryCategory> = [
  'all',
  'village',
  'gram_sabha',
  'development',
  'events',
  'office',
  'general',
];

export function GalleryPage() {
  const { language, gallery } = useApp();
  const t = COPY[language];
  const [category, setCategory] = useState<'all' | GalleryCategory>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);

  const publishedPhotos = useMemo(() => gallery.filter((g) => g.published), [gallery]);
  const filtered = useMemo(
    () =>
      category === 'all'
        ? publishedPhotos
        : publishedPhotos.filter((g) => g.category === category),
    [publishedPhotos, category]
  );

  const activePhoto = activeIndex != null ? filtered[activeIndex] ?? null : null;
  const activeUrl = activePhoto ? safeUrl(activePhoto.image_url) : null;

  const closeViewer = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((i) => (i != null && i > 0 ? i - 1 : i));
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((i) => (i != null && i < filtered.length - 1 ? i + 1 : i));
  }, [filtered.length]);

  // Reset image loading state whenever the active photo changes
  useEffect(() => {
    setImgLoaded(false);
    setImgFailed(false);
  }, [activePhoto?.id]);

  // Lock body scroll and enable keyboard navigation while lightbox is open
  useEffect(() => {
    if (activeIndex == null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeViewer();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeViewer, goPrev, goNext]);

  // Keep active thumbnail centered in the filmstrip
  useEffect(() => {
    if (activeIndex == null || !thumbStripRef.current) return;
    const activeThumb = thumbStripRef.current.querySelector<HTMLButtonElement>(
      `[data-thumb-index="${activeIndex}"]`
    );
    activeThumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (startX == null || startY == null) return;

    const endX = e.changedTouches[0]?.clientX ?? startX;
    const endY = e.changedTouches[0]?.clientY ?? startY;
    const dx = endX - startX;
    const dy = endY - startY;

    // Horizontal swipe only
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const backLabel = language === 'mr' ? 'गॅलरीकडे परत' : 'Back to Gallery';

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'छायाचित्र दालन' : 'Photo Gallery'}
        description={
          language === 'mr'
            ? 'गावातील कार्यक्रम, ग्रामसभा, कार्यालय व विकासकामांची सत्यापित छायाचित्रे.'
            : 'Verified photographs of village life, Gram Sabha meetings, events, and development works.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {publishedPhotos.length === 0 ? (
          <EmptyStateCard
            title={t.common.awaitingUpdateTitle}
            body={t.home.galleryEmpty}
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter gallery by category">
              {CATEGORY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setCategory(opt);
                    setActiveIndex(null);
                  }}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                    category === opt
                      ? 'bg-[#0F2B5B] text-white border-[#0F2B5B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {opt === 'all' ? t.common.all : GALLERY_CATEGORY_LABELS[opt][language]}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <EmptyStateCard />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className="gp-card gp-card-interactive overflow-hidden text-left group focus-visible:outline-offset-2 flex flex-col"
                  >
                    <div className="relative overflow-hidden w-full">
                      <ImageSlot
                        src={photo.image_url}
                        alt={localizedText(language, photo.title_en, photo.title_mr)}
                        aspect="landscape"
                        className="transition-transform duration-300 group-hover:scale-105"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 right-2.5 h-8 w-8 rounded-full bg-slate-950/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                      <p className="text-xs text-[#1B6B3A] font-medium">
                        {GALLERY_CATEGORY_LABELS[photo.category][language]}
                        {photo.taken_date ? ` · ${formatDate(photo.taken_date, language)}` : ''}
                      </p>
                      <h2 className="mt-1 text-sm font-semibold text-slate-900">
                        {localizedText(language, photo.title_en, photo.title_mr)}
                      </h2>
                      {(photo.description_en || photo.description_mr) && (
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                          {localizedText(language, photo.description_en, photo.description_mr)}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Full-Viewport Responsive Lightbox Viewer */}
      {activePhoto && activeIndex != null && (
        <div
          className="fixed inset-0 z-50 h-[100dvh] w-full flex flex-col bg-slate-950/95 backdrop-blur-sm gp-animate-fade text-white"
          role="dialog"
          aria-modal="true"
          aria-label={localizedText(language, activePhoto.title_en, activePhoto.title_mr)}
        >
          {/* Top bar with clear Back to Gallery button */}
          <div className="shrink-0 flex items-center justify-between gap-3 px-3 sm:px-6 py-3 bg-slate-950/80 border-b border-white/10">
            <button
              type="button"
              onClick={closeViewer}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>

            <span className="text-xs sm:text-sm font-medium text-slate-300 tabular-nums">
              {activeIndex + 1} / {filtered.length}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              {activeUrl && (
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={language === 'mr' ? 'मूळ छायाचित्र उघडा' : 'Open full image in new tab'}
                  aria-label={language === 'mr' ? 'मूळ छायाचित्र उघडा' : 'Open full image in new tab'}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={closeViewer}
                aria-label={t.common.close}
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Responsive Image Stage (click empty backdrop to close; swipe left/right on mobile) */}
          <div
            className="flex-1 min-h-0 relative flex items-center justify-center px-3 sm:px-16 py-3 overflow-hidden select-none"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeViewer();
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {filtered.length > 1 && (
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label={t.common.previous}
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-25 disabled:pointer-events-none text-white items-center justify-center transition-colors backdrop-blur-sm"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            )}

            {activeUrl && !imgFailed ? (
              <div className="relative flex items-center justify-center w-full h-full pointer-events-none">
                {!imgLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="h-7 w-7 text-slate-400 animate-spin" aria-hidden="true" />
                  </div>
                )}
                <img
                  key={activePhoto.id}
                  src={activeUrl}
                  alt={localizedText(language, activePhoto.title_en, activePhoto.title_mr)}
                  referrerPolicy="no-referrer"
                  onLoad={() => setImgLoaded(true)}
                  onError={() => {
                    setImgLoaded(true);
                    setImgFailed(true);
                  }}
                  className={`pointer-events-auto max-h-full max-w-full w-auto h-auto object-contain rounded-lg shadow-2xl transition-opacity duration-200 ${
                    imgLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-slate-400 text-sm">
                <ImageOff className="h-8 w-8" aria-hidden="true" />
                <span>{language === 'mr' ? 'छायाचित्र लोड होऊ शकले नाही.' : 'Could not load this image.'}</span>
              </div>
            )}

            {filtered.length > 1 && (
              <button
                type="button"
                disabled={activeIndex >= filtered.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label={t.common.next}
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 disabled:opacity-25 disabled:pointer-events-none text-white items-center justify-center transition-colors backdrop-blur-sm"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Caption, Description, Mobile Nav & Thumbnail Strip */}
          <div className="shrink-0 bg-slate-950/85 border-t border-white/10 px-4 sm:px-6 py-3.5 space-y-3">
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-medium text-emerald-300">
                  {GALLERY_CATEGORY_LABELS[activePhoto.category][language]}
                  {activePhoto.taken_date ? ` · ${formatDate(activePhoto.taken_date, language)}` : ''}
                </p>
                <h3 className="text-sm sm:text-base font-semibold text-white break-words">
                  {localizedText(language, activePhoto.title_en, activePhoto.title_mr)}
                </h3>
                {(activePhoto.description_en || activePhoto.description_mr) && (
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-h-20 overflow-y-auto pr-1">
                    {localizedText(language, activePhoto.description_en, activePhoto.description_mr)}
                  </p>
                )}
              </div>

              {filtered.length > 1 && (
                <div className="flex sm:hidden items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={activeIndex === 0}
                    onClick={goPrev}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    {t.common.previous}
                  </button>
                  <button
                    type="button"
                    disabled={activeIndex >= filtered.length - 1}
                    onClick={goNext}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white"
                  >
                    {t.common.next}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* Quick Thumbnail Filmstrip */}
            {filtered.length > 1 && (
              <div
                ref={thumbStripRef}
                className="max-w-4xl mx-auto flex items-center gap-2 overflow-x-auto pb-1"
                aria-label={language === 'mr' ? 'इतर छायाचित्रे' : 'More photos'}
              >
                {filtered.map((p, idx) => {
                  const thumbUrl = safeUrl(p.image_url);
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-thumb-index={idx}
                      onClick={() => setActiveIndex(idx)}
                      aria-label={localizedText(language, p.title_en, p.title_mr)}
                      aria-current={isActive ? 'true' : undefined}
                      className={`h-11 w-16 rounded overflow-hidden shrink-0 border-2 transition-all ${
                        isActive
                          ? 'border-white opacity-100 scale-105'
                          : 'border-transparent opacity-55 hover:opacity-90'
                      }`}
                    >
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full bg-slate-800" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
