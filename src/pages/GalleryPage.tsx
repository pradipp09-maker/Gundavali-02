import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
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

  const publishedPhotos = gallery.filter((g) => g.published);
  const filtered =
    category === 'all'
      ? publishedPhotos
      : publishedPhotos.filter((g) => g.category === category);

  const activePhoto = activeIndex != null ? filtered[activeIndex] ?? null : null;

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
                    className="bg-white border border-slate-200 rounded-md overflow-hidden text-left hover:border-[#0F2B5B]/60 transition-colors focus-visible:outline-offset-2"
                  >
                    <ImageSlot
                      src={photo.image_url}
                      alt={localizedText(language, photo.title_en, photo.title_mr)}
                      aspect="landscape"
                    />
                    <div className="p-4">
                      <p className="text-xs text-[#1B6B3A] font-medium">
                        {GALLERY_CATEGORY_LABELS[photo.category][language]}
                        {photo.taken_date ? ` · ${formatDate(photo.taken_date, language)}` : ''}
                      </p>
                      <h2 className="mt-1 text-sm font-semibold text-slate-900">
                        {localizedText(language, photo.title_en, photo.title_mr)}
                      </h2>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex != null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={localizedText(language, activePhoto.title_en, activePhoto.title_mr)}
        >
          <div className="bg-white rounded-md max-w-4xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  {GALLERY_CATEGORY_LABELS[activePhoto.category][language]}
                  {activePhoto.taken_date ? ` · ${formatDate(activePhoto.taken_date, language)}` : ''}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 truncate">
                  {localizedText(language, activePhoto.title_en, activePhoto.title_mr)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="h-9 w-9 rounded border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                aria-label={t.common.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-slate-900 flex items-center justify-center max-h-[65vh] overflow-hidden">
              {safeUrl(activePhoto.image_url) && (
                <img
                  src={safeUrl(activePhoto.image_url)!}
                  alt={localizedText(language, activePhoto.title_en, activePhoto.title_mr)}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-auto object-contain"
                />
              )}
            </div>
            <div className="px-5 py-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <p className="text-xs text-slate-600 line-clamp-2">
                {localizedText(language, activePhoto.description_en, activePhoto.description_mr)}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => (i != null && i > 0 ? i - 1 : i))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  {t.common.previous}
                </button>
                <button
                  type="button"
                  disabled={activeIndex >= filtered.length - 1}
                  onClick={() => setActiveIndex((i) => (i != null && i < filtered.length - 1 ? i + 1 : i))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
                >
                  {t.common.next}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
