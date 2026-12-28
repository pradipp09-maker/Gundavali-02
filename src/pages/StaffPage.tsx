import { useState } from 'react';
import { Phone, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { ImageSlot } from '../components/ImageSlot';
import { SectionDocuments } from '../components/SectionDocuments';
import { Reveal } from '../components/Reveal';

export function StaffPage() {
  const { language, staff } = useApp();
  const t = COPY[language];
  const [query, setQuery] = useState('');

  const publishedStaff = staff.filter((s) => s.published);
  const filtered = publishedStaff.filter((s) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const hay = `${s.name_en} ${s.name_mr || ''} ${s.designation_en} ${s.designation_mr || ''} ${s.phone || ''}`.toLowerCase();
    return hay.includes(q);
  });

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'कर्मचारी वृंद' : 'Staff and Employees'}
        description={
          language === 'mr'
            ? 'ग्रामपंचायत अधिकारी व ग्रामपंचायत कार्यालयातील सर्व कर्मचारी यांची माहिती.'
            : 'Directory of Gram Panchayat Adhikari and Gram Panchayat administrative staff.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {publishedStaff.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-600 tabular-nums">
                {language === 'mr'
                  ? `एकूण ${filtered.length} कर्मचारी`
                  : `Showing ${filtered.length} of ${publishedStaff.length} staff`}
              </p>
              <div className="relative w-full sm:w-80">
                <Search
                  className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={language === 'mr' ? 'नाव, पद किंवा नंबर शोधा...' : 'Search by name, role, or phone...'}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:border-[#0F2B5B] focus:outline-none"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyStateCard />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((person, idx) => (
                  <Reveal key={person.id} delayMs={Math.min(idx * 25, 220)}>
                    <article className="gp-card gp-card-interactive h-full p-5 flex items-start gap-4">
                      <div className="w-20 shrink-0">
                        <ImageSlot
                          src={person.photo_url}
                          alt={localizedText(language, person.name_en, person.name_mr)}
                          aspect="square"
                          variant="person"
                          className="rounded-lg"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#1B6B3A]">
                          {localizedText(language, person.designation_en, person.designation_mr)}
                        </p>
                        <h2 className="mt-1 text-base font-bold text-slate-900">
                          {localizedText(language, person.name_en, person.name_mr)}
                        </h2>
                        {language === 'en' && person.name_mr && (
                          <p className="text-xs text-slate-500 mt-0.5">{person.name_mr}</p>
                        )}
                        {language === 'mr' && person.name_en && (
                          <p className="text-xs text-slate-500 mt-0.5">{person.name_en}</p>
                        )}
                        {localizedText(language, person.department_en, person.department_mr) && (
                          <p className="mt-1.5 text-xs text-slate-600">
                            {t.common.department}:{' '}
                            {localizedText(language, person.department_en, person.department_mr)}
                          </p>
                        )}
                        {localizedText(language, person.office_timing_en, person.office_timing_mr) && (
                          <p className="mt-1 text-xs text-slate-600">
                            {t.common.timing}:{' '}
                            {localizedText(language, person.office_timing_en, person.office_timing_mr)}
                          </p>
                        )}
                        {person.phone && (
                          <a
                            href={`tel:${person.phone}`}
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#0F2B5B] hover:underline tabular-nums"
                          >
                            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            {person.phone}
                          </a>
                        )}
                        {person.email && (
                          <p className="mt-1 text-xs text-slate-600 break-all">{person.email}</p>
                        )}
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}

        <SectionDocuments pageSlug="staff" />
      </div>
    </div>
  );
}
