import { FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, formatBytes, formatDate, localizedText } from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import type { PageSlug } from '../types/database';

interface SectionDocumentsProps {
  pageSlug: PageSlug;
}

export function SectionDocuments({ pageSlug }: SectionDocumentsProps) {
  const { language, documents } = useApp();
  const t = COPY[language].common;

  const docs = documents.filter((d) => d.published && d.page_slug === pageSlug);

  return (
    <section className="mt-10 border-t border-slate-200 pt-8" aria-labelledby="section-docs-heading">
      <div className="flex items-center gap-2.5 mb-4">
        <FileText className="h-5 w-5 text-[#0F2B5B]" aria-hidden="true" />
        <h2 id="section-docs-heading" className="text-lg font-semibold text-slate-900">
          {t.officialDocuments}
        </h2>
      </div>

      {docs.length === 0 ? (
        <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded-md px-5 py-4">
          {t.noDocuments}
        </p>
      ) : (
        <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-200">
          {docs.map((doc) => {
            const href = safeUrl(doc.pdf_url);
            const title = localizedText(language, doc.title_en, doc.title_mr);
            const sizeText = formatBytes(doc.file_size_bytes);
            const dateText = formatDate(doc.document_date, language);
            return (
              <div
                key={doc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 truncate">{title}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>PDF</span>
                    {dateText && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{dateText}</span>
                      </>
                    )}
                    {sizeText && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{sizeText}</span>
                      </>
                    )}
                  </div>
                </div>
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F2B5B] bg-slate-50 border border-slate-300 rounded hover:bg-[#0F2B5B] hover:text-white hover:border-[#0F2B5B] transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.openPdf}
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
