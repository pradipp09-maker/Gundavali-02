import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { SectionDocuments } from '../components/SectionDocuments';

export function WardsPage() {
  const { language, wards } = useApp();
  const t = COPY[language];

  const publishedWards = wards.filter((w) => w.published);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'प्रभाग / वॉर्ड' : 'Wards'}
        description={
          language === 'mr'
            ? 'ग्रामपंचायत प्रभाग रचना, परिसर व आरक्षणाची अधिकृत माहिती.'
            : 'Official ward structure, coverage areas, seat counts, and reservation details.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {publishedWards.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <>
            <div className="gp-card px-6 py-4 flex flex-wrap items-center gap-6 text-sm">
              <div>
                <span className="text-slate-500">
                  {language === 'mr' ? 'एकूण प्रभाग:' : 'Total Wards:'}
                </span>{' '}
                <span className="font-bold text-[#0F2B5B] tabular-nums">{publishedWards.length}</span>
              </div>
              {publishedWards.some((w) => w.population != null) && (
                <div>
                  <span className="text-slate-500">
                    {language === 'mr' ? 'एकूण लोकसंख्या:' : 'Total Population:'}
                  </span>{' '}
                  <span className="font-bold text-[#1B6B3A] tabular-nums">
                    {publishedWards
                      .reduce((sum, w) => sum + (w.population ?? 0), 0)
                      .toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {publishedWards.map((ward) => {
                const name = localizedText(language, ward.name_en, ward.name_mr);
                const areaDesc = localizedText(language, ward.area_description_en, ward.area_description_mr);
                const reservation = localizedText(
                  language,
                  ward.reservation_category_en,
                  ward.reservation_category_mr
                );
                return (
                  <article
                    key={ward.id}
                    className="gp-card gp-card-interactive p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-3 border-b border-slate-200 pb-3">
                        <span className="text-xs font-mono font-medium text-[#1B6B3A] tabular-nums">
                          {t.common.ward} {ward.ward_number}
                        </span>
                        {ward.seats_count != null && (
                          <span className="text-xs text-slate-500 tabular-nums">
                            {t.common.seats}: {ward.seats_count}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-lg font-semibold text-slate-900">{name}</h2>
                      {ward.population != null && (
                        <p className="mt-2 text-sm text-slate-700">
                          <span className="text-slate-500">
                            {language === 'mr' ? 'लोकसंख्या:' : 'Population:'}
                          </span>{' '}
                          <span className="font-bold text-[#0F2B5B] tabular-nums">
                            {ward.population.toLocaleString('en-IN')}
                          </span>
                        </p>
                      )}
                      {areaDesc && (
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{areaDesc}</p>
                      )}
                    </div>
                    {reservation && (
                      <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600">
                        <span className="font-medium text-slate-700">{t.common.reservation}:</span>{' '}
                        {reservation}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        )}

        <SectionDocuments pageSlug="wards" />
      </div>
    </div>
  );
}
