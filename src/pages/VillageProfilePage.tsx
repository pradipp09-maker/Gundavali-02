import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { SectionDocuments } from '../components/SectionDocuments';

export function VillageProfilePage() {
  const { language, settings } = useApp();
  const t = COPY[language];

  const stats = [
    {
      label: language === 'mr' ? 'एकूण क्षेत्रफळ (चौ. कि.मी.)' : 'Total Area (sq. km)',
      value: settings.area_sq_km != null ? `${settings.area_sq_km}` : null,
    },
    {
      label: language === 'mr' ? 'एकूण लोकसंख्या' : 'Total Population',
      value: settings.population_total != null ? settings.population_total.toLocaleString('en-IN') : null,
    },
    {
      label: language === 'mr' ? 'पुरुष लोकसंख्या' : 'Male Population',
      value: settings.population_male != null ? settings.population_male.toLocaleString('en-IN') : null,
    },
    {
      label: language === 'mr' ? 'महिला लोकसंख्या' : 'Female Population',
      value: settings.population_female != null ? settings.population_female.toLocaleString('en-IN') : null,
    },
    {
      label: language === 'mr' ? 'एकूण कुटुंबे' : 'Total Households',
      value: settings.households_count != null ? settings.households_count.toLocaleString('en-IN') : null,
    },
    {
      label: language === 'mr' ? 'साक्षरता दर (%)' : 'Literacy Rate (%)',
      value: settings.literacy_rate != null ? `${settings.literacy_rate}%` : null,
    },
  ];

  const hasAnyStat = stats.some((s) => s.value !== null);
  const facilities = settings.facilities_json || [];
  const sourceNote = localizedText(language, settings.profile_source_en, settings.profile_source_mr);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'गावाची माहिती' : 'Village Profile'}
        description={
          language === 'mr'
            ? 'अधिकृत जनगणना व ग्रामपंचायत नोंदींवर आधारित गावाची भौगोलिक, लोकसंख्याविषयक व सुविधा माहिती.'
            : 'Verified geographic, demographic, and public facility information from official village records.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {!hasAnyStat && facilities.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <>
            {hasAnyStat && (
              <section>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stats.map((s) => (
                    <div key={s.label} className="bg-white border border-slate-200 rounded-md p-5">
                      <p className="text-xs font-medium text-slate-500">{s.label}</p>
                      <p className="mt-2 text-2xl font-bold text-[#0F2B5B] tabular-nums">
                        {s.value ?? '—'}
                      </p>
                    </div>
                  ))}
                </div>
                {sourceNote && (
                  <p className="mt-3 text-xs text-slate-500">
                    {t.common.source}: {sourceNote}
                  </p>
                )}
              </section>
            )}

            {facilities.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-base font-semibold text-[#0F2B5B]">
                    {language === 'mr' ? 'मूलभूत व सार्वजनिक सुविधा' : 'Public Amenities & Facilities'}
                  </h2>
                </div>
                <dl className="divide-y divide-slate-200">
                  {facilities.map((item, idx) => (
                    <div key={`${item.label_en}-${idx}`} className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                      <dt className="font-medium text-slate-700">
                        {localizedText(language, item.label_en, item.label_mr)}
                      </dt>
                      <dd className="sm:col-span-2 text-slate-900">
                        {localizedText(language, item.value_en, item.value_mr) || t.common.notProvided}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </>
        )}

        <SectionDocuments pageSlug="village-profile" />
      </div>
    </div>
  );
}
