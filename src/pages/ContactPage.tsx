import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, localizedText } from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import { PageHeader } from '../components/PageHeader';
import { SectionDocuments } from '../components/SectionDocuments';

export function ContactPage() {
  const { language, settings } = useApp();
  const t = COPY[language];

  const address = localizedText(language, settings.office_address_en, settings.office_address_mr);
  const hours = localizedText(language, settings.office_hours_en, settings.office_hours_mr);
  const mapHref = safeUrl(settings.map_url);

  return (
    <div>
      <PageHeader
        title={language === 'mr' ? 'संपर्क' : 'Contact Us'}
        description={
          language === 'mr'
            ? 'ग्रामपंचायत कार्यालयाचा अधिकृत पत्ता, वेळ आणि संपर्क माहिती.'
            : 'Official Gram Panchayat office address, working hours, and contact channels.'
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="gp-card p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-lg bg-slate-100 text-[#0F2B5B] flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{t.common.address}</h2>
                <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                  {address || `${settings.gp_name_en} Gram Panchayat, ${t.talukaLabel}: ${settings.taluka}, ${t.districtLabel}: ${settings.district}, ${settings.state}`}
                </p>
                {settings.pin_code && (
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {t.common.pinCode}: {settings.pin_code}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-slate-100 pt-5">
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-[#1B6B3A] flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{t.common.officeHours}</h2>
                <p className="mt-1 text-sm text-slate-700">{hours || t.common.notProvided}</p>
              </div>
            </div>
          </div>

          <div className="gp-card p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-lg bg-slate-100 text-[#0F2B5B] flex items-center justify-center shrink-0">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{t.common.phone}</h2>
                {settings.phone_primary ? (
                  <a
                    href={`tel:${settings.phone_primary}`}
                    className="mt-1 inline-block text-sm font-medium text-[#0F2B5B] hover:underline tabular-nums"
                  >
                    {settings.phone_primary}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-slate-700">{t.common.notProvided}</p>
                )}
                {settings.phone_secondary && (
                  <a
                    href={`tel:${settings.phone_secondary}`}
                    className="block mt-0.5 text-sm text-[#0F2B5B] hover:underline tabular-nums"
                  >
                    {settings.phone_secondary}
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3.5 border-t border-slate-100 pt-5">
              <div className="h-10 w-10 rounded-lg bg-emerald-50 text-[#1B6B3A] flex items-center justify-center shrink-0">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">{t.common.email}</h2>
                {settings.official_email ? (
                  <a
                    href={`mailto:${settings.official_email}`}
                    className="mt-1 inline-block text-sm font-medium text-[#0F2B5B] hover:underline break-all"
                  >
                    {settings.official_email}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-slate-700">{t.common.notProvided}</p>
                )}
              </div>
            </div>

            {mapHref && (
              <div className="border-t border-slate-100 pt-5">
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F2B5B] bg-slate-50 border border-slate-300 rounded hover:bg-[#0F2B5B] hover:text-white hover:border-[#0F2B5B] transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  {language === 'mr' ? 'नकाशावर स्थान पहा' : 'Open location on map'}
                </a>
              </div>
            )}
          </div>
        </div>

        <SectionDocuments pageSlug="contact" />
      </div>
    </div>
  );
}
