import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { ImageSlot } from '../components/ImageSlot';
import { SectionDocuments } from '../components/SectionDocuments';

export function StaffPage() {
  const { language, staff } = useApp();
  const t = COPY[language];

  const publishedStaff = staff.filter((s) => s.published);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'कर्मचारी वृंद' : 'Staff and Employees'}
        description={
          language === 'mr'
            ? 'ग्रामसेवक व ग्रामपंचायत कार्यालयातील सर्व कर्मचारी यांची माहिती.'
            : 'Directory of Gram Sevak and Gram Panchayat administrative staff.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {publishedStaff.length === 0 ? (
          <EmptyStateCard />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {publishedStaff.map((person) => (
              <article
                key={person.id}
                className="bg-white border border-slate-200 rounded-md p-5 flex items-start gap-4"
              >
                <div className="w-20 shrink-0">
                  <ImageSlot
                    src={person.photo_url}
                    alt={localizedText(language, person.name_en, person.name_mr)}
                    aspect="square"
                    variant="person"
                    className="rounded"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#1B6B3A]">
                    {localizedText(language, person.designation_en, person.designation_mr)}
                  </p>
                  <h2 className="mt-1 text-base font-bold text-slate-900">
                    {localizedText(language, person.name_en, person.name_mr)}
                  </h2>
                  {localizedText(language, person.department_en, person.department_mr) && (
                    <p className="mt-1 text-xs text-slate-600">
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
                    <p className="mt-1.5 text-xs text-slate-700 tabular-nums">{person.phone}</p>
                  )}
                  {person.email && (
                    <p className="mt-0.5 text-xs text-slate-700 break-all">{person.email}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <SectionDocuments pageSlug="staff" />
      </div>
    </div>
  );
}
