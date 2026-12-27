import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  FileText,
  Hammer,
  Images,
  Landmark,
  MapPin,
  Megaphone,
  Phone,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  COPY,
  NOTICE_CATEGORY_LABELS,
  formatDate,
  localizedText,
} from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import { ImageSlot } from '../components/ImageSlot';

export function HomePage() {
  const { language, settings, wards, members, staff, gallery, notices, works } = useApp();
  const t = COPY[language];

  const gpName = localizedText(language, settings.gp_name_en, settings.gp_name_mr) || 'Gundavali';
  const aboutSummary = localizedText(language, settings.about_summary_en, settings.about_summary_mr);
  const sarpanchMessage = localizedText(language, settings.sarpanch_message_en, settings.sarpanch_message_mr);

  const pubWards = wards.filter((w) => w.published);
  const pubMembers = members.filter((m) => m.published);
  const pubStaff = staff.filter((s) => s.published);
  const pubGallery = gallery.filter((g) => g.published);
  const pubNotices = notices.filter((n) => n.published);
  const pubWorks = works.filter((w) => w.published);

  const leadership = pubMembers.filter((m) => m.is_leadership).slice(0, 3);
  const featuredNotice = pubNotices.find((n) => n.is_featured) ?? pubNotices[0] ?? null;
  const recentNotices = pubNotices.filter((n) => n.id !== featuredNotice?.id).slice(0, 4);
  const previewPhotos = pubGallery.slice(0, 4);

  const quickAccess = [
    {
      to: '/notices',
      icon: Megaphone,
      title: t.nav.notices,
      desc: language === 'mr' ? 'अधिकृत सूचना, ग्रामसभा व परिपत्रके पहा' : 'View public notices, Gram Sabha updates, and circulars.',
      tone: 'text-[#0F2B5B] bg-slate-100',
    },
    {
      to: '/development-works',
      icon: Hammer,
      title: t.nav.developmentWorks,
      desc: language === 'mr' ? 'गावातील नियोजित, सुरू व पूर्ण विकासकामे' : 'Browse planned, ongoing, and completed village works.',
      tone: 'text-[#1B6B3A] bg-emerald-50',
    },
    {
      to: '/elected-members',
      icon: Users,
      title: t.nav.electedMembers,
      desc: language === 'mr' ? 'सरपंच, उपसरपंच व सर्व प्रभाग सदस्य' : 'Directory of Sarpanch, Upasarpanch, and ward members.',
      tone: 'text-[#0F2B5B] bg-slate-100',
    },
    {
      to: '/gallery',
      icon: Images,
      title: t.nav.gallery,
      desc: language === 'mr' ? 'गावातील कार्यक्रम व विकासकामांची छायाचित्रे' : 'Official village, Gram Sabha, and event photographs.',
      tone: 'text-[#1B6B3A] bg-emerald-50',
    },
  ];

  const directoryCards = [
    {
      num: '01',
      to: '/about',
      icon: Landmark,
      title: language === 'mr' ? 'ग्रामपंचायतीविषयी' : 'About Gram Panchayat',
      desc: language === 'mr' ? 'परिचय, इतिहास, दृष्टीकोन आणि ध्येय' : 'Official overview, history, vision, and mission.',
    },
    {
      num: '02',
      to: '/village-profile',
      icon: MapPin,
      title: language === 'mr' ? 'गावाची माहिती' : 'Village Profile',
      desc: language === 'mr' ? 'लोकसंख्या, क्षेत्रफळ आणि मूलभूत सुविधा' : 'Area, demographics, and village public facilities.',
    },
    {
      num: '03',
      to: '/wards',
      icon: Building2,
      title: language === 'mr' ? 'प्रभाग / वॉर्ड' : 'Wards',
      desc: language === 'mr' ? 'प्रभाग रचना, परिसर व आरक्षण माहिती' : 'Ward boundaries, coverage areas, and seat structure.',
    },
    {
      num: '04',
      to: '/elected-members',
      icon: Users,
      title: language === 'mr' ? 'लोकप्रतिनिधी' : 'Elected Members',
      desc: language === 'mr' ? 'सरपंच, उपसरपंच व निवडून आलेले सदस्य' : 'Current elected representatives and tenure records.',
    },
    {
      num: '05',
      to: '/staff',
      icon: UserCheck,
      title: language === 'mr' ? 'कर्मचारी वृंद' : 'Staff and Employees',
      desc: language === 'mr' ? 'ग्रामसेवक व कार्यालयीन कर्मचारी माहिती' : 'Gram Sevak and Panchayat office staff directory.',
    },
    {
      num: '06',
      to: '/gallery',
      icon: Images,
      title: language === 'mr' ? 'छायाचित्र दालन' : 'Photo Gallery',
      desc: language === 'mr' ? 'सत्यापित छायाचित्रांचे वर्गीकृत दालन' : 'Categorized collection of official photographs.',
    },
    {
      num: '07',
      to: '/notices',
      icon: Megaphone,
      title: language === 'mr' ? 'सूचना व जाहिराती' : 'Notices and Announcements',
      desc: language === 'mr' ? 'जाहीर सूचना व स्वाक्षरीकृत PDF कागदपत्रे' : 'Public notices and official signed PDF attachments.',
    },
    {
      num: '08',
      to: '/development-works',
      icon: Hammer,
      title: language === 'mr' ? 'विकासकामे' : 'Development Works',
      desc: language === 'mr' ? 'कामांची स्थिती, छायाचित्रे व पूर्णता कागदपत्रे' : 'Status, photos, and completion documents of works.',
    },
  ];

  const metrics = [
    { label: t.home.metricWards, value: pubWards.length },
    { label: t.home.metricMembers, value: pubMembers.length },
    { label: t.home.metricStaff, value: pubStaff.length },
    { label: t.home.metricWorks, value: pubWorks.length },
  ];

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-[#0F2B5B] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#86EFAC]">
              {t.home.heroKicker}
            </p>
            <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight tracking-tight text-balance">
              {language === 'mr'
                ? `${t.home.heroTitlePrefix} ${gpName}`
                : `${gpName} ${t.home.heroTitlePrefix}`}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-200 font-medium">
              {t.talukaLabel}: {settings.taluka} · {t.districtLabel}: {settings.district} · {settings.state}
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              {aboutSummary || t.home.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/notices"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#1B6B3A] hover:bg-[#15572f] text-white rounded transition-colors whitespace-nowrap"
              >
                {t.home.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/village-profile"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-white/40 text-white hover:bg-white/10 rounded transition-colors whitespace-nowrap"
              >
                {t.home.secondaryCta}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-stretch">
            {safeUrl(settings.hero_image_url) ? (
              <div className="w-full overflow-hidden rounded-md border border-white/20 bg-[#0A1F42]">
                <img
                  src={safeUrl(settings.hero_image_url)!}
                  alt={`${gpName} ${t.gramPanchayatLabel}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full min-h-[220px] object-cover"
                />
              </div>
            ) : (
              <div className="w-full min-h-[220px] rounded-md border border-white/20 bg-[#0A1F42] p-6 sm:p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <span className="text-xs font-medium text-slate-300">{t.officialPortal}</span>
                  <span className="text-xs font-mono text-[#86EFAC] tabular-nums">{settings.pin_code || settings.taluka}</span>
                </div>
                <div className="py-6">
                  <p className="text-sm font-semibold text-white">{gpName} {t.gramPanchayatLabel}</p>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {t.home.officialPhotoPending}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4 text-xs">
                  <div>
                    <p className="text-slate-400">{t.talukaLabel}</p>
                    <p className="font-semibold text-white mt-0.5">{settings.taluka}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">{t.districtLabel}</p>
                    <p className="font-semibold text-white mt-0.5">{settings.district}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Access 4-card Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10" aria-label={t.home.quickAccessHeading}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickAccess.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="bg-white border border-slate-200 rounded-md p-5 hover:border-[#0F2B5B]/50 transition-colors flex flex-col justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <div className={`h-10 w-10 rounded-full shrink-0 flex items-center justify-center ${item.tone}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Published Portal Metrics Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10" aria-labelledby="metrics-heading">
        <div className="bg-white border border-slate-200 rounded-md px-6 py-7">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-slate-200">
            <h2 id="metrics-heading" className="text-base font-semibold text-slate-900">
              {t.home.metricsHeading}
            </h2>
            <p className="text-xs text-slate-500">{t.home.metricsSub}</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:divide-x divide-slate-200 pt-6">
            {metrics.map((m) => (
              <div key={m.label} className="text-center px-4">
                <p className="text-3xl font-bold text-[#0F2B5B] tabular-nums">
                  {m.value > 0 ? m.value : '—'}
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-600">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12" aria-labelledby="leadership-heading">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 id="leadership-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.leadershipHeading}
          </h2>
          <Link to="/elected-members" className="text-sm font-semibold text-[#1B6B3A] hover:underline whitespace-nowrap shrink-0">
            {t.common.viewDetails}
          </Link>
        </div>

        {leadership.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {leadership.map((member) => (
              <div
                key={member.id}
                className="bg-white border border-slate-200 rounded-md p-5 flex items-center gap-4"
              >
                <div className="w-24 shrink-0">
                  <ImageSlot
                    src={member.photo_url}
                    alt={localizedText(language, member.name_en, member.name_mr)}
                    aspect="square"
                    variant="person"
                    className="rounded"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1B6B3A]">
                    {localizedText(language, member.designation_en, member.designation_mr)}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 truncate">
                    {localizedText(language, member.name_en, member.name_mr)}
                  </h3>
                  {member.ward_number != null && (
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {t.common.ward} {member.ward_number}
                    </p>
                  )}
                  {member.phone && (
                    <p className="mt-1.5 text-xs text-slate-600 tabular-nums">{member.phone}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-md p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-28 shrink-0">
              <ImageSlot
                alt={t.home.leadershipHeading}
                aspect="square"
                variant="person"
                className="rounded"
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-slate-900">{t.common.awaitingUpdateTitle}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                {sarpanchMessage || t.home.leadershipEmpty}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* About Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" aria-labelledby="about-heading">
        <div className="bg-white border border-slate-200 rounded-md p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <ImageSlot
              src={settings.hero_image_url}
              alt={`${gpName} ${t.gramPanchayatLabel}`}
              aspect="landscape"
              fallbackLabel={t.home.officialPhotoPending}
              className="rounded"
            />
          </div>
          <div className="lg:col-span-7">
            <h2 id="about-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
              {t.home.aboutHeading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              {aboutSummary || t.home.aboutEmpty}
            </p>
            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-200 pt-5 text-xs">
              <div>
                <p className="text-slate-500">{t.talukaLabel}</p>
                <p className="font-semibold text-slate-900 mt-0.5">{settings.taluka}</p>
              </div>
              <div>
                <p className="text-slate-500">{t.districtLabel}</p>
                <p className="font-semibold text-slate-900 mt-0.5">{settings.district}</p>
              </div>
              <div>
                <p className="text-slate-500">{t.common.lgdCode}</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">{settings.lgd_code || '—'}</p>
              </div>
            </div>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0F2B5B] hover:text-[#1B6B3A] transition-colors"
            >
              {t.home.readMore}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Public Information Directory (8 numbered cards matching approved pages) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" aria-labelledby="directory-heading">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 id="directory-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.directoryHeading}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{t.home.directorySub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {directoryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="bg-white border border-slate-200 rounded-md p-5 hover:border-[#0F2B5B]/50 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-9 w-9 rounded bg-slate-100 text-[#0F2B5B] flex items-center justify-center">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">{card.num}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{card.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Latest Notices & Announcements Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" aria-labelledby="notices-heading">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 id="notices-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.noticesHeading}
          </h2>
          <Link to="/notices" className="text-sm font-semibold text-[#1B6B3A] hover:underline whitespace-nowrap shrink-0">
            {t.home.viewAllNotices}
          </Link>
        </div>

        {pubNotices.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-md px-6 py-10 text-center">
            <Megaphone className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-600">{t.home.noticesEmpty}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {featuredNotice && (
              <article className="lg:col-span-6 bg-[#0F2B5B] text-white rounded-md p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#86EFAC]">
                    <span>{NOTICE_CATEGORY_LABELS[featuredNotice.category][language]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDate(featuredNotice.notice_date, language)}</span>
                  </div>
                  <h3 className="mt-3 text-xl font-bold leading-snug">
                    {localizedText(language, featuredNotice.title_en, featuredNotice.title_mr)}
                  </h3>
                  {localizedText(language, featuredNotice.summary_en, featuredNotice.summary_mr) && (
                    <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                      {localizedText(language, featuredNotice.summary_en, featuredNotice.summary_mr)}
                    </p>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {safeUrl(featuredNotice.pdf_url) && (
                    <a
                      href={safeUrl(featuredNotice.pdf_url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white text-[#0F2B5B] rounded hover:bg-slate-100 transition-colors"
                    >
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.common.openPdf}
                    </a>
                  )}
                  <Link to="/notices" className="text-xs font-semibold text-slate-200 hover:text-white underline underline-offset-4">
                    {t.home.viewAllNotices}
                  </Link>
                </div>
              </article>
            )}

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-md divide-y divide-slate-200 flex flex-col justify-between">
              {recentNotices.length === 0 ? (
                <div className="p-6 text-sm text-slate-600 flex-1 flex items-center justify-center">
                  {t.home.viewAllNotices}
                </div>
              ) : (
                recentNotices.map((notice) => (
                  <article key={notice.id} className="p-5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-[#1B6B3A]">
                          {NOTICE_CATEGORY_LABELS[notice.category][language]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(notice.notice_date, language)}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900 leading-snug">
                        {localizedText(language, notice.title_en, notice.title_mr)}
                      </h3>
                    </div>
                    {safeUrl(notice.pdf_url) && (
                      <a
                        href={safeUrl(notice.pdf_url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2B5B] hover:underline shrink-0 whitespace-nowrap"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        PDF
                      </a>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        )}
      </section>

      {/* Gallery Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" aria-labelledby="gallery-preview-heading">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 id="gallery-preview-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.galleryHeading}
          </h2>
          <Link to="/gallery" className="text-sm font-semibold text-[#1B6B3A] hover:underline whitespace-nowrap shrink-0">
            {t.home.viewAllPhotos}
          </Link>
        </div>

        {previewPhotos.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-md px-6 py-8 text-center">
            <Images className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
              {t.home.galleryEmpty}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {previewPhotos.map((photo) => (
              <Link
                key={photo.id}
                to="/gallery"
                className="bg-white border border-slate-200 rounded-md overflow-hidden hover:border-[#0F2B5B]/50 transition-colors"
              >
                <ImageSlot
                  src={photo.image_url}
                  alt={localizedText(language, photo.title_en, photo.title_mr)}
                  aspect="landscape"
                />
                <div className="p-3.5">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {localizedText(language, photo.title_en, photo.title_mr)}
                  </p>
                  {photo.taken_date && (
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(photo.taken_date, language)}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Office Contact Strip (Links to 9th public page: Contact Us) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="bg-white border border-slate-200 rounded-md p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-full bg-slate-100 text-[#0F2B5B] flex items-center justify-center shrink-0">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.home.contactStripTitle}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {localizedText(language, settings.office_address_en, settings.office_address_mr) ||
                  `${t.talukaLabel}: ${settings.taluka}, ${t.districtLabel}: ${settings.district}, ${settings.state}`}
              </p>
              {(settings.phone_primary || settings.official_email) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                  {settings.phone_primary && <span>{settings.phone_primary}</span>}
                  {settings.phone_primary && settings.official_email && <span aria-hidden="true">·</span>}
                  {settings.official_email && <span>{settings.official_email}</span>}
                </div>
              )}
            </div>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0F2B5B] hover:bg-[#0A1F42] text-white rounded transition-colors whitespace-nowrap shrink-0"
          >
            {t.home.contactStripCta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
