import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { ImageSlot } from '../components/ImageSlot';
import { SectionDocuments } from '../components/SectionDocuments';

export function AboutPage() {
  const { language, settings } = useApp();
  const t = COPY[language];

  const gpName = localizedText(language, settings.gp_name_en, settings.gp_name_mr) || 'Gundavali';
  const summary = localizedText(language, settings.about_summary_en, settings.about_summary_mr);
  const history = localizedText(language, settings.history_en, settings.history_mr);
  const vision = localizedText(language, settings.vision_en, settings.vision_mr);
  const mission = localizedText(language, settings.mission_en, settings.mission_mr);
  const message = localizedText(language, settings.sarpanch_message_en, settings.sarpanch_message_mr);

  const hasContent = Boolean(summary || history || vision || mission || message);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'ग्रामपंचायतीविषयी' : 'About Gram Panchayat'}
        description={`${gpName} · ${t.talukaLabel}: ${settings.taluka} · ${t.districtLabel}: ${settings.district} · ${settings.state}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4">
            <ImageSlot
              src={settings.hero_image_url}
              alt={`${gpName} ${t.gramPanchayatLabel}`}
              aspect="landscape"
              fallbackLabel={t.home.officialPhotoPending}
              className="rounded-md"
            />
            <dl className="mt-4 bg-white border border-slate-200 rounded-md divide-y divide-slate-200 text-sm">
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-slate-500">{t.gramPanchayatLabel}</dt>
                <dd className="font-medium text-slate-900 text-right">{gpName}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-slate-500">{t.talukaLabel}</dt>
                <dd className="font-medium text-slate-900">{settings.taluka}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-slate-500">{t.districtLabel}</dt>
                <dd className="font-medium text-slate-900">{settings.district}</dd>
              </div>
              <div className="px-4 py-3 flex justify-between gap-4">
                <dt className="text-slate-500">{t.stateLabel}</dt>
                <dd className="font-medium text-slate-900">{settings.state}</dd>
              </div>
              {settings.lgd_code && (
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-slate-500">{t.common.lgdCode}</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">{settings.lgd_code}</dd>
                </div>
              )}
              {settings.census_code && (
                <div className="px-4 py-3 flex justify-between gap-4">
                  <dt className="text-slate-500">{t.common.censusCode}</dt>
                  <dd className="font-medium text-slate-900 tabular-nums">{settings.census_code}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="lg:col-span-8 space-y-6">
            {!hasContent ? (
              <EmptyStateCard />
            ) : (
              <>
                {summary && (
                  <article className="bg-white border border-slate-200 rounded-md p-6">
                    <h2 className="text-lg font-semibold text-[#0F2B5B]">
                      {language === 'mr' ? 'परिचय' : 'Overview'}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                      {summary}
                    </p>
                  </article>
                )}

                {history && (
                  <article className="bg-white border border-slate-200 rounded-md p-6">
                    <h2 className="text-lg font-semibold text-[#0F2B5B]">
                      {language === 'mr' ? 'इतिहास' : 'History'}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                      {history}
                    </p>
                  </article>
                )}

                {(vision || mission) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {vision && (
                      <article className="bg-white border border-slate-200 rounded-md p-6">
                        <h2 className="text-lg font-semibold text-[#1B6B3A]">
                          {language === 'mr' ? 'दृष्टीकोन' : 'Vision'}
                        </h2>
                        <p className="mt-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {vision}
                        </p>
                      </article>
                    )}
                    {mission && (
                      <article className="bg-white border border-slate-200 rounded-md p-6">
                        <h2 className="text-lg font-semibold text-[#0F2B5B]">
                          {language === 'mr' ? 'ध्येय' : 'Mission'}
                        </h2>
                        <p className="mt-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {mission}
                        </p>
                      </article>
                    )}
                  </div>
                )}

                {message && (
                  <article className="bg-white border border-slate-200 rounded-md p-6">
                    <h2 className="text-lg font-semibold text-[#0F2B5B]">
                      {language === 'mr' ? 'सरपंच संदेश' : 'Leadership Message'}
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                      {message}
                    </p>
                  </article>
                )}
              </>
            )}
          </div>
        </div>

        <SectionDocuments pageSlug="about" />
      </div>
    </div>
  );
}
