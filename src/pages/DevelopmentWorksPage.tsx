import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, WORK_STATUS_LABELS, localizedText } from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import type { WorkStatus } from '../types/database';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { ImageSlot } from '../components/ImageSlot';
import { SectionDocuments } from '../components/SectionDocuments';

const STATUS_OPTIONS: Array<'all' | WorkStatus> = ['all', 'planned', 'ongoing', 'completed'];

export function DevelopmentWorksPage() {
  const { language, works } = useApp();
  const t = COPY[language];
  const [statusFilter, setStatusFilter] = useState<'all' | WorkStatus>('all');

  const publishedWorks = works.filter((w) => w.published);
  const filtered =
    statusFilter === 'all'
      ? publishedWorks
      : publishedWorks.filter((w) => w.status === statusFilter);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'विकासकामे' : 'Development Works'}
        description={
          language === 'mr'
            ? 'गावातील नियोजित, सुरू व पूर्ण झालेल्या सार्वजनिक विकासकामांची माहिती.'
            : 'Public record of planned, ongoing, and completed village development works.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {publishedWorks.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter works by status">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatusFilter(opt)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                    statusFilter === opt
                      ? 'bg-[#0F2B5B] text-white border-[#0F2B5B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {opt === 'all' ? t.common.all : WORK_STATUS_LABELS[opt][language]}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <EmptyStateCard />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                {filtered.map((work) => {
                  const pdfHref = safeUrl(work.pdf_url);
                  const beforeSrc = safeUrl(work.before_photo_url);
                  const afterSrc = safeUrl(work.after_photo_url);
                  const photoCount = (beforeSrc ? 1 : 0) + (afterSrc ? 1 : 0);
                  // Only label photos "Before"/"After" when there is a real pair to compare.
                  const showPhotoCaptions = photoCount > 1;
                  return (
                    <article key={work.id} className="gp-card gp-card-interactive p-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span
                              className={`font-semibold ${
                                work.status === 'completed'
                                  ? 'text-[#1B6B3A]'
                                  : work.status === 'ongoing'
                                  ? 'text-[#0F2B5B]'
                                  : 'text-slate-600'
                              }`}
                            >
                              {WORK_STATUS_LABELS[work.status][language]}
                            </span>
                            {work.ward_number != null && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {t.common.ward} {work.ward_number}
                                </span>
                              </>
                            )}
                            {work.sanctioned_year != null && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{work.sanctioned_year}</span>
                              </>
                            )}
                            {localizedText(language, work.category_en, work.category_mr) && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{localizedText(language, work.category_en, work.category_mr)}</span>
                              </>
                            )}
                          </div>
                          <h2 className="mt-1.5 text-lg font-bold text-slate-900">
                            {localizedText(language, work.title_en, work.title_mr)}
                          </h2>
                          {localizedText(language, work.description_en, work.description_mr) && (
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
                              {localizedText(language, work.description_en, work.description_mr)}
                            </p>
                          )}
                          {localizedText(language, work.implementing_agency_en, work.implementing_agency_mr) && (
                            <p className="mt-2 text-xs text-slate-600">
                              <span className="font-medium text-slate-700">{t.common.agency}:</span>{' '}
                              {localizedText(language, work.implementing_agency_en, work.implementing_agency_mr)}
                            </p>
                          )}
                        </div>
                        {pdfHref && (
                          <a
                            href={pdfHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F2B5B] bg-slate-50 border border-slate-300 rounded hover:bg-[#0F2B5B] hover:text-white hover:border-[#0F2B5B] transition-colors whitespace-nowrap shrink-0"
                          >
                            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.common.openPdf}
                          </a>
                        )}
                      </div>

                      {photoCount > 0 && (
                        <div
                          className={`mt-5 grid grid-cols-1 gap-4 ${
                            photoCount > 1 ? 'sm:grid-cols-2' : 'sm:max-w-xl'
                          }`}
                        >
                          {beforeSrc && (
                            <div>
                              <ImageSlot
                                src={work.before_photo_url}
                                alt={`${localizedText(language, work.title_en, work.title_mr)} - ${t.common.beforePhoto}`}
                                aspect="landscape"
                                className="rounded"
                              />
                              {showPhotoCaptions && (
                                <p className="mt-1.5 text-xs text-slate-500">{t.common.beforePhoto}</p>
                              )}
                            </div>
                          )}
                          {afterSrc && (
                            <div>
                              <ImageSlot
                                src={work.after_photo_url}
                                alt={`${localizedText(language, work.title_en, work.title_mr)} - ${t.common.afterPhoto}`}
                                aspect="landscape"
                                className="rounded"
                              />
                              {showPhotoCaptions && (
                                <p className="mt-1.5 text-xs text-slate-500">{t.common.afterPhoto}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        <SectionDocuments pageSlug="development-works" />
      </div>
    </div>
  );
}
