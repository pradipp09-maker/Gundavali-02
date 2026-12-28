import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { COPY, formatDate, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { ImageSlot } from '../components/ImageSlot';
import { SectionDocuments } from '../components/SectionDocuments';

export function ElectedMembersPage() {
  const { language, members } = useApp();
  const t = COPY[language];
  const [wardFilter, setWardFilter] = useState<string>('all');

  const publishedMembers = members.filter((m) => m.published);
  const wardNumbers = Array.from(
    new Set(publishedMembers.map((m) => m.ward_number).filter((n): n is number => n != null))
  ).sort((a, b) => a - b);

  const filtered =
    wardFilter === 'all'
      ? publishedMembers
      : publishedMembers.filter((m) => String(m.ward_number) === wardFilter);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'लोकप्रतिनिधी' : 'Elected Members'}
        description={
          language === 'mr'
            ? 'सरपंच, उपसरपंच व सर्व प्रभाग सदस्यांची अधिकृत यादी.'
            : 'Directory of Sarpanch, Upasarpanch, and elected ward representatives.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {publishedMembers.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <>
            {wardNumbers.length > 0 && (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by ward">
                <button
                  type="button"
                  onClick={() => setWardFilter('all')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded border transition-colors ${
                    wardFilter === 'all'
                      ? 'bg-[#0F2B5B] text-white border-[#0F2B5B]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {t.common.all}
                </button>
                {wardNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setWardFilter(String(num))}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded border transition-colors tabular-nums ${
                      wardFilter === String(num)
                        ? 'bg-[#0F2B5B] text-white border-[#0F2B5B]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {t.common.ward} {num}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filtered.map((member) => (
                <article
                  key={member.id}
                  className="gp-card gp-card-interactive overflow-hidden flex flex-col"
                >
                  <ImageSlot
                    src={member.photo_url}
                    alt={localizedText(language, member.name_en, member.name_mr)}
                    aspect="portrait"
                    variant="person"
                    fallbackLabel={t.home.officialPhotoPending}
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#1B6B3A]">
                        {localizedText(language, member.designation_en, member.designation_mr)}
                      </p>
                      <h2 className="mt-1 text-base font-bold text-slate-900">
                        {localizedText(language, member.name_en, member.name_mr)}
                      </h2>
                      {language === 'en' && member.name_mr && (
                        <p className="text-xs text-slate-500 mt-0.5">{member.name_mr}</p>
                      )}
                      {language === 'mr' && member.name_en && (
                        <p className="text-xs text-slate-500 mt-0.5">{member.name_en}</p>
                      )}
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        {member.ward_number != null && (
                          <p className="tabular-nums">
                            {t.common.ward}: {member.ward_number}
                          </p>
                        )}
                        {(member.tenure_from || member.tenure_to) && (
                          <p>
                            {t.common.tenure}: {formatDate(member.tenure_from, language) || '—'} –{' '}
                            {formatDate(member.tenure_to, language) || '—'}
                          </p>
                        )}
                        {member.phone && <p className="tabular-nums">{member.phone}</p>}
                        {member.email && <p className="break-all">{member.email}</p>}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <SectionDocuments pageSlug="elected-members" />
      </div>
    </div>
  );
}
