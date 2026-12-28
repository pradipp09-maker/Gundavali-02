import { useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, NOTICE_CATEGORY_LABELS, formatDate, localizedText } from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import type { NoticeCategory } from '../types/database';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { SectionDocuments } from '../components/SectionDocuments';

const CATEGORIES: Array<'all' | NoticeCategory> = ['all', 'announcement', 'gram_sabha', 'circular', 'public_notice'];

export function NoticesPage() {
  const { language, notices } = useApp();
  const t = COPY[language];
  const [category, setCategory] = useState<'all' | NoticeCategory>('all');
  const [query, setQuery] = useState('');

  const publishedNotices = notices.filter((n) => n.published);
  const filtered = publishedNotices.filter((n) => {
    const matchCat = category === 'all' || n.category === category;
    const text = `${n.title_en} ${n.title_mr || ''} ${n.summary_en || ''} ${n.summary_mr || ''}`.toLowerCase();
    const matchQ = !query.trim() || text.includes(query.trim().toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'सूचना व जाहिराती' : 'Notices and Announcements'}
        description={
          language === 'mr'
            ? 'अधिकृत जाहीर सूचना, ग्रामसभा वेळापत्रक, परिपत्रके व स्वाक्षरीकृत PDF.'
            : 'Official public notices, Gram Sabha schedules, circulars, and signed PDF attachments.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {publishedNotices.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter notices">
                {CATEGORIES.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCategory(opt)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                      category === opt
                        ? 'bg-[#0F2B5B] text-white border-[#0F2B5B]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {opt === 'all' ? t.common.all : NOTICE_CATEGORY_LABELS[opt][language]}
                  </button>
                ))}
              </div>
              <div className="relative w-full md:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.common.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded focus:border-[#0F2B5B] focus:outline-none"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyStateCard />
            ) : (
              <div className="gp-card divide-y divide-slate-100 overflow-hidden">
                {filtered.map((notice) => {
                  const pdfHref = safeUrl(notice.pdf_url);
                  return (
                    <article key={notice.id} className="p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-[#1B6B3A]">
                            {NOTICE_CATEGORY_LABELS[notice.category][language]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatDate(notice.notice_date, language)}</span>
                          {notice.valid_until && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {language === 'mr' ? 'अंतिम तारीख' : 'Valid until'}:{' '}
                                {formatDate(notice.valid_until, language)}
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                          {localizedText(language, notice.title_en, notice.title_mr)}
                        </h2>
                        {localizedText(language, notice.summary_en, notice.summary_mr) && (
                          <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
                            {localizedText(language, notice.summary_en, notice.summary_mr)}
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
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        <SectionDocuments pageSlug="notices" />
      </div>
    </div>
  );
}
