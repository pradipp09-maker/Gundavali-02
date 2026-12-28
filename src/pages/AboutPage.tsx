import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { PageHeader } from '../components/PageHeader';
import { SectionDocuments } from '../components/SectionDocuments';
import { Reveal } from '../components/Reveal';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { CivicEmblem } from '../components/CivicEmblem';

export function AboutPage() {
  const { language, settings, wards, members, staff } = useApp();
  const t = COPY[language];

  const gpName = localizedText(language, settings.gp_name_en, settings.gp_name_mr) || 'Gundavali';
  const officeAddress = localizedText(language, settings.office_address_en, settings.office_address_mr);
  const summary = localizedText(language, settings.about_summary_en, settings.about_summary_mr);
  const history = localizedText(language, settings.history_en, settings.history_mr);
  const vision = localizedText(language, settings.vision_en, settings.vision_mr);
  const mission = localizedText(language, settings.mission_en, settings.mission_mr);
  const message = localizedText(language, settings.sarpanch_message_en, settings.sarpanch_message_mr);

  const totalPopulation =
    settings.population_total ??
    wards.reduce((sum, w) => sum + (typeof w.population === 'number' ? w.population : 0), 0);

  const prashasak = members[0];
  const gramSevak = staff.find(
    (s) =>
      s.designation_en?.toLowerCase().includes('adhikari') ||
      s.designation_en?.toLowerCase().includes('gram sevak') ||
      s.designation_mr?.includes('अधिकारी')
  );

  const hasNarrative = Boolean(summary || history || vision || mission || message);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'ग्रामपंचायतीविषयी' : 'About Gram Panchayat'}
        description={`${gpName} · ${t.talukaLabel}: ${settings.taluka} · ${t.districtLabel}: ${settings.district} · ${settings.state}`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Full-width Official Logo & Banner Showcase */}
        <Reveal>
          <section className="gp-card rounded-xl overflow-hidden bg-white">
            <div className="bg-gradient-to-r from-[#0F2B5B]/5 via-white to-[#1B6B3A]/5 px-6 py-6 sm:px-10 sm:py-8 border-b border-slate-100">
              <img
                src="/assets/aistudio/image_bc39f7d4.png"
                alt={language === 'mr' ? 'ग्रामपंचायत गुंदवली अधिकृत नामफलक' : 'Grampanchayat Gundavali Official Banner'}
                className="w-full max-w-4xl mx-auto h-auto object-contain rounded-lg"
              />
            </div>

            <div className="px-6 py-6 sm:px-10 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start sm:items-center gap-4">
                <CivicEmblem
                  logoUrl={settings.logo_url}
                  size="lg"
                  alt={`${gpName} ${t.gramPanchayatLabel}`}
                />
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F2B5B] leading-tight">
                    {language === 'mr'
                      ? `${t.gramPanchayatLabel} ${gpName}`
                      : `${gpName} ${t.gramPanchayatLabel}`}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {t.talukaLabel}: {settings.taluka} · {t.districtLabel}: {settings.district} · {settings.state}
                    {settings.pin_code ? ` · PIN: ${settings.pin_code}` : ''}
                  </p>
                  {settings.establishment_date && (
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#1B6B3A] bg-[#1B6B3A]/8 px-2.5 py-1 rounded">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {language === 'mr'
                        ? `स्थापना: ${settings.establishment_date}`
                        : `Established: ${settings.establishment_date}`}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-6 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-8">
                <div>
                  <p className="text-xs text-slate-500">
                    {language === 'mr' ? 'एकूण प्रभाग' : 'Total Wards'}
                  </p>
                  <p className="text-2xl font-bold text-[#0F2B5B] tabular-nums">
                    <AnimatedNumber value={wards.length} />
                  </p>
                </div>
                {totalPopulation > 0 && (
                  <div>
                    <p className="text-xs text-slate-500">
                      {language === 'mr' ? 'लोकसंख्या' : 'Population'}
                    </p>
                    <p className="text-2xl font-bold text-[#1B6B3A] tabular-nums">
                      <AnimatedNumber value={totalPopulation} />
                    </p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-slate-500">
                    {language === 'mr' ? 'कर्मचारी' : 'Staff'}
                  </p>
                  <p className="text-2xl font-bold text-[#0F2B5B] tabular-nums">
                    <AnimatedNumber value={staff.length} />
                  </p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Balanced Two-Column Official Information */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Reveal className="lg:col-span-5" delayMs={60}>
            <section className="gp-card rounded-xl h-full overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2.5">
                <Building2 className="h-4.5 w-4.5 text-[#0F2B5B]" aria-hidden="true" />
                <h2 className="text-base font-semibold text-[#0F2B5B]">
                  {language === 'mr' ? 'अधिकृत ओळख व तपशील' : 'Official Identity & Details'}
                </h2>
              </div>
              <dl className="divide-y divide-slate-100 text-sm">
                <div className="px-6 py-3.5 flex justify-between gap-4">
                  <dt className="text-slate-500">{t.gramPanchayatLabel}</dt>
                  <dd className="font-semibold text-slate-900 text-right">{gpName}</dd>
                </div>
                {settings.establishment_date && (
                  <div className="px-6 py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500">
                      {language === 'mr' ? 'स्थापना दिनांक' : 'Establishment Date'}
                    </dt>
                    <dd className="font-medium text-slate-900 tabular-nums">
                      {settings.establishment_date}
                    </dd>
                  </div>
                )}
                <div className="px-6 py-3.5 flex justify-between gap-4">
                  <dt className="text-slate-500">{t.talukaLabel}</dt>
                  <dd className="font-medium text-slate-900">{settings.taluka}</dd>
                </div>
                <div className="px-6 py-3.5 flex justify-between gap-4">
                  <dt className="text-slate-500">{t.districtLabel}</dt>
                  <dd className="font-medium text-slate-900">{settings.district}</dd>
                </div>
                <div className="px-6 py-3.5 flex justify-between gap-4">
                  <dt className="text-slate-500">{t.stateLabel}</dt>
                  <dd className="font-medium text-slate-900">{settings.state}</dd>
                </div>
                {settings.pin_code && (
                  <div className="px-6 py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t.common.pinCode}</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">{settings.pin_code}</dd>
                  </div>
                )}
                {settings.lgd_code && (
                  <div className="px-6 py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t.common.lgdCode}</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">{settings.lgd_code}</dd>
                  </div>
                )}
                {settings.census_code && (
                  <div className="px-6 py-3.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t.common.censusCode}</dt>
                    <dd className="font-medium text-slate-900 tabular-nums">{settings.census_code}</dd>
                  </div>
                )}
              </dl>
            </section>
          </Reveal>

          <Reveal className="lg:col-span-7" delayMs={120}>
            <section className="gp-card rounded-xl h-full flex flex-col overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2.5">
                <ShieldCheck className="h-4.5 w-4.5 text-[#1B6B3A]" aria-hidden="true" />
                <h2 className="text-base font-semibold text-[#0F2B5B]">
                  {language === 'mr' ? 'कार्यालय व प्रशासन' : 'Office & Administration'}
                </h2>
              </div>

              <div className="p-6 space-y-5 flex-1">
                {officeAddress && (
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 shrink-0 rounded-lg bg-[#0F2B5B]/8 text-[#0F2B5B] flex items-center justify-center mt-0.5">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500">{t.common.address}</p>
                      <p className="mt-0.5 text-sm text-slate-800 leading-relaxed">{officeAddress}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {settings.phone_primary && (
                    <a
                      href={`tel:${settings.phone_primary}`}
                      className="gp-card-interactive rounded-lg p-3.5 flex items-center gap-3 bg-slate-50/60"
                    >
                      <div className="h-9 w-9 shrink-0 rounded-lg bg-[#1B6B3A]/10 text-[#1B6B3A] flex items-center justify-center">
                        <Phone className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">{t.common.phone}</p>
                        <p className="text-sm font-semibold text-slate-900 tabular-nums truncate">
                          {settings.phone_primary}
                        </p>
                      </div>
                    </a>
                  )}
                  {settings.official_email && (
                    <a
                      href={`mailto:${settings.official_email}`}
                      className="gp-card-interactive rounded-lg p-3.5 flex items-center gap-3 bg-slate-50/60"
                    >
                      <div className="h-9 w-9 shrink-0 rounded-lg bg-[#0F2B5B]/10 text-[#0F2B5B] flex items-center justify-center">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">{t.common.email}</p>
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {settings.official_email}
                        </p>
                      </div>
                    </a>
                  )}
                </div>

                {(prashasak || gramSevak) && (
                  <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {prashasak && (
                      <div className="rounded-lg border border-slate-200 p-4 bg-white">
                        <p className="text-xs font-medium text-[#1B6B3A]">
                          {localizedText(language, prashasak.designation_en, prashasak.designation_mr)}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#0F2B5B]">
                          {localizedText(language, prashasak.name_en, prashasak.name_mr)}
                        </p>
                      </div>
                    )}
                    {gramSevak && (
                      <div className="rounded-lg border border-slate-200 p-4 bg-white">
                        <p className="text-xs font-medium text-[#0F2B5B]">
                          {localizedText(language, gramSevak.designation_en, gramSevak.designation_mr)}
                        </p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {localizedText(language, gramSevak.name_en, gramSevak.name_mr)}
                        </p>
                        {gramSevak.phone && (
                          <p className="mt-1 text-xs text-slate-600 tabular-nums">
                            {gramSevak.phone}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-3 flex flex-wrap gap-3">
                  <Link
                    to="/wards"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2B5B] hover:text-[#1B6B3A] transition-colors"
                  >
                    <Users className="h-4 w-4" aria-hidden="true" />
                    {language === 'mr' ? 'प्रभाग माहिती पहा' : 'View Ward Details'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <span className="text-slate-300" aria-hidden="true">·</span>
                  <Link
                    to="/staff"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2B5B] hover:text-[#1B6B3A] transition-colors"
                  >
                    {language === 'mr' ? 'संपूर्ण कर्मचारी यादी' : 'Full Staff Directory'}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          </Reveal>
        </div>

        {/* Optional Admin-Published Narrative Sections */}
        {hasNarrative && (
          <div className="space-y-6">
            {summary && (
              <Reveal>
                <article className="gp-card rounded-xl p-6 sm:p-8">
                  <h2 className="text-lg font-semibold text-[#0F2B5B]">
                    {language === 'mr' ? 'परिचय' : 'Overview'}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                    {summary}
                  </p>
                </article>
              </Reveal>
            )}

            {history && (
              <Reveal>
                <article className="gp-card rounded-xl p-6 sm:p-8">
                  <h2 className="text-lg font-semibold text-[#0F2B5B]">
                    {language === 'mr' ? 'इतिहास' : 'History'}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                    {history}
                  </p>
                </article>
              </Reveal>
            )}

            {(vision || mission) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {vision && (
                  <Reveal>
                    <article className="gp-card rounded-xl p-6 sm:p-8 h-full">
                      <h2 className="text-lg font-semibold text-[#1B6B3A]">
                        {language === 'mr' ? 'दृष्टीकोन' : 'Vision'}
                      </h2>
                      <p className="mt-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {vision}
                      </p>
                    </article>
                  </Reveal>
                )}
                {mission && (
                  <Reveal delayMs={80}>
                    <article className="gp-card rounded-xl p-6 sm:p-8 h-full">
                      <h2 className="text-lg font-semibold text-[#0F2B5B]">
                        {language === 'mr' ? 'ध्येय' : 'Mission'}
                      </h2>
                      <p className="mt-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {mission}
                      </p>
                    </article>
                  </Reveal>
                )}
              </div>
            )}

            {message && (
              <Reveal>
                <article className="gp-card rounded-xl p-6 sm:p-8">
                  <h2 className="text-lg font-semibold text-[#0F2B5B]">
                    {language === 'mr' ? 'सरपंच संदेश' : 'Leadership Message'}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                    {message}
                  </p>
                </article>
              </Reveal>
            )}
          </div>
        )}

        <SectionDocuments pageSlug="about" />
      </div>
    </div>
  );
}
