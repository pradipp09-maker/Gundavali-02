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
import { Reveal } from '../components/Reveal';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { CivicEmblem } from '../components/CivicEmblem';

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
      desc: language === 'mr' ? 'प्रशासक, सरपंच व सर्व प्रभाग सदस्य' : 'Directory of Prashasak, office bearers, and ward members.',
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
      desc: language === 'mr' ? 'प्रभाग रचना, लोकसंख्या व आरक्षण माहिती' : 'Ward boundaries, population, and seat structure.',
    },
    {
      num: '04',
      to: '/elected-members',
      icon: Users,
      title: language === 'mr' ? 'लोकप्रतिनिधी' : 'Elected Members',
      desc: language === 'mr' ? 'प्रशासक व निवडून आलेले सदस्य' : 'Prashasak and elected representatives directory.',
    },
    {
      num: '05',
      to: '/staff',
      icon: UserCheck,
      title: language === 'mr' ? 'कर्मचारी वृंद' : 'Staff and Employees',
      desc: language === 'mr' ? 'ग्रामपंचायत अधिकारी व कर्मचारी यादी' : 'Gram Panchayat Adhikari and staff directory.',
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
    { label: language === 'mr' ? 'एकूण लोकसंख्या' : 'Total Population', value: settings.population_total ?? 0 },
    { label: t.home.metricStaff, value: pubStaff.length },
    { label: t.home.metricWorks, value: pubWorks.length },
  ];

  return (
    <div>
      {/* Modern Architectural Navy Hero */}
      <section className="gp-hero-surface text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="gp-animate-in text-xs font-semibold tracking-wider text-[#86EFAC]">
              {t.home.heroKicker}
              {settings.establishment_date ? ` · Est. ${settings.establishment_date}` : ''}
            </p>
            <h1 className="gp-animate-in gp-delay-1 mt-3 text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.14] tracking-tight text-balance">
              {language === 'mr'
                ? `${t.home.heroTitlePrefix} ${gpName}`
                : `${gpName} ${t.home.heroTitlePrefix}`}
            </h1>
            <p className="gp-animate-in gp-delay-2 mt-3 text-sm sm:text-base text-slate-200 font-medium">
              {t.talukaLabel}: {settings.taluka} · {t.districtLabel}: {settings.district} · {settings.state}
              {settings.pin_code ? ` · ${settings.pin_code}` : ''}
            </p>
            <p className="gp-animate-in gp-delay-3 mt-4 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-2xl">
              {aboutSummary || t.home.heroSubtitle}
            </p>

            <div className="gp-animate-in gp-delay-4 mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/notices"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#1B6B3A] hover:bg-[#15572f] text-white rounded-md shadow-sm transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
              >
                {t.home.primaryCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/staff"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border border-white/35 bg-white/5 hover:bg-white/15 text-white rounded-md transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
              >
                {t.nav.staff}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-stretch gp-animate-in gp-delay-2">
            {safeUrl(settings.hero_image_url) ? (
              <div className="w-full overflow-hidden rounded-xl border border-white/20 bg-[#091D3F] shadow-xl">
                <img
                  src={safeUrl(settings.hero_image_url)!}
                  alt={`${gpName} ${t.gramPanchayatLabel}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full min-h-[250px] object-cover"
                />
              </div>
            ) : (
              <div className="w-full min-h-[260px] rounded-xl border border-white/15 bg-white text-slate-900 p-7 sm:p-8 shadow-2xl flex flex-col justify-between items-center text-center">
                <div className="w-full flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-3">
                  <span>{t.officialPortal}</span>
                  <span className="font-mono text-[#1B6B3A] font-medium tabular-nums">
                    {settings.pin_code || '421302'}
                  </span>
                </div>

                <div className="py-5 flex flex-col items-center gp-float-gentle">
                  <CivicEmblem
                    logoUrl={settings.logo_url}
                    size="xl"
                    alt={`${gpName} ${t.gramPanchayatLabel}`}
                  />
                  <p className="mt-3 text-base font-bold text-[#0F2B5B]">
                    ग्रामपंचायत {settings.gp_name_mr || gpName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {settings.taluka}, {settings.district}, {settings.state}
                  </p>
                </div>

                <div className="w-full grid grid-cols-2 gap-4 border-t border-slate-100 pt-3.5 text-xs">
                  <div>
                    <p className="text-slate-500">{language === 'mr' ? 'स्थापना दिनांक' : 'Established'}</p>
                    <p className="font-semibold text-[#0F2B5B] mt-0.5 tabular-nums">
                      {settings.establishment_date || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">{language === 'mr' ? 'एकूण प्रभाग' : 'Total Wards'}</p>
                    <p className="font-semibold text-[#1B6B3A] mt-0.5 tabular-nums">
                      {pubWards.length > 0 ? pubWards.length : '—'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Access 4-card Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-7 relative z-10" aria-label={t.home.quickAccessHeading}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickAccess.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.to} delayMs={idx * 65}>
                <Link
                  to={item.to}
                  className="gp-card gp-card-interactive h-full p-5 flex items-start gap-3.5 group"
                >
                  <div
                    className={`h-11 w-11 rounded-lg shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${item.tone}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-slate-900 group-hover:text-[#0F2B5B] transition-colors">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Published Portal Metrics Row with Animated Counters */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="gp-card px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-slate-100">
            <h2 id="metrics-heading" className="text-base font-semibold text-slate-900">
              {t.home.metricsHeading}
            </h2>
            <p className="text-xs text-slate-500">{t.home.metricsSub}</p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:divide-x divide-slate-200 pt-7">
            {metrics.map((m) => (
              <div key={m.label} className="text-center px-4">
                <p className="text-3xl sm:text-4xl font-bold text-[#0F2B5B] tabular-nums">
                  <AnimatedNumber value={m.value} />
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-600">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Leadership Highlight */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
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
              <div key={member.id} className="gp-card gp-card-interactive p-5 flex items-center gap-4">
                <div className="w-24 shrink-0">
                  <ImageSlot
                    src={member.photo_url}
                    alt={localizedText(language, member.name_en, member.name_mr)}
                    aspect="square"
                    variant="person"
                    className="rounded-lg"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1B6B3A]">
                    {localizedText(language, member.designation_en, member.designation_mr)}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900 truncate">
                    {localizedText(language, member.name_en, member.name_mr)}
                  </h3>
                  {member.name_mr && language === 'en' && (
                    <p className="text-xs text-slate-500 mt-0.5">{member.name_mr}</p>
                  )}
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
          <div className="gp-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-28 shrink-0">
              <ImageSlot alt={t.home.leadershipHeading} aspect="square" variant="person" className="rounded-lg" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-slate-900">{t.common.awaitingUpdateTitle}</h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed max-w-2xl">
                {sarpanchMessage || t.home.leadershipEmpty}
              </p>
            </div>
          </div>
        )}
      </Reveal>

      {/* About Split Section */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="gp-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            {settings.hero_image_url ? (
              <ImageSlot
                src={settings.hero_image_url}
                alt={`${gpName} ${t.gramPanchayatLabel}`}
                aspect="landscape"
                fallbackLabel={t.home.officialPhotoPending}
                className="rounded-lg"
              />
            ) : (
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-5 flex items-center justify-center min-h-[190px]">
                <img
                  src="/assets/aistudio/image_bc39f7d4.png"
                  alt="ग्रामपंचायत गुंदवली अधिकृत नामफलक"
                  className="w-full h-auto object-contain"
                />
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <h2 id="about-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
              {t.home.aboutHeading}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              {aboutSummary || t.home.aboutEmpty}
            </p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-5 text-xs">
              <div>
                <p className="text-slate-500">{language === 'mr' ? 'स्थापना दिनांक' : 'Established'}</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {settings.establishment_date || '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">{language === 'mr' ? 'एकूण लोकसंख्या' : 'Total Population'}</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {settings.population_total != null ? settings.population_total.toLocaleString('en-IN') : '—'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">{t.common.pinCode}</p>
                <p className="font-semibold text-slate-900 mt-0.5 tabular-nums">{settings.pin_code || '—'}</p>
              </div>
            </div>
            <Link
              to="/about"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0F2B5B] hover:text-[#1B6B3A] transition-colors group"
            >
              {t.home.readMore}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Reveal>

      {/* Public Information Directory (8 numbered cards matching approved pages) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14" aria-labelledby="directory-heading">
        <Reveal className="text-center max-w-2xl mx-auto mb-8">
          <h2 id="directory-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.directoryHeading}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{t.home.directorySub}</p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {directoryCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <Reveal key={card.to} delayMs={idx * 45}>
                <Link
                  to={card.to}
                  className="gp-card gp-card-interactive h-full p-5 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="h-10 w-10 rounded-lg bg-slate-100 text-[#0F2B5B] flex items-center justify-center transition-colors duration-200 group-hover:bg-[#0F2B5B] group-hover:text-white">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-mono text-slate-400 tabular-nums">{card.num}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#0F2B5B] transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Latest Notices & Announcements Split */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 id="notices-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.noticesHeading}
          </h2>
          <Link to="/notices" className="text-sm font-semibold text-[#1B6B3A] hover:underline whitespace-nowrap shrink-0">
            {t.home.viewAllNotices}
          </Link>
        </div>

        {pubNotices.length === 0 ? (
          <div className="gp-card px-6 py-10 text-center">
            <Megaphone className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-sm text-slate-600">{t.home.noticesEmpty}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {featuredNotice && (
              <article className="lg:col-span-6 gp-hero-surface text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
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
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white text-[#0F2B5B] rounded-md hover:bg-slate-100 transition-colors"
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

            <div className="lg:col-span-6 gp-card divide-y divide-slate-100 flex flex-col justify-between overflow-hidden">
              {recentNotices.length === 0 ? (
                <div className="p-6 text-sm text-slate-600 flex-1 flex items-center justify-center">
                  {t.home.viewAllNotices}
                </div>
              ) : (
                recentNotices.map((notice) => (
                  <article key={notice.id} className="p-5 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors">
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
      </Reveal>

      {/* Gallery Preview */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 id="gallery-preview-heading" className="text-xl sm:text-2xl font-bold text-[#0F2B5B]">
            {t.home.galleryHeading}
          </h2>
          <Link to="/gallery" className="text-sm font-semibold text-[#1B6B3A] hover:underline whitespace-nowrap shrink-0">
            {t.home.viewAllPhotos}
          </Link>
        </div>

        {previewPhotos.length === 0 ? (
          <div className="gp-card px-6 py-8 text-center">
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
                className="gp-card gp-card-interactive overflow-hidden group"
              >
                <div className="overflow-hidden">
                  <ImageSlot
                    src={photo.image_url}
                    alt={localizedText(language, photo.title_en, photo.title_mr)}
                    aspect="landscape"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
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
      </Reveal>

      {/* Office Contact Strip */}
      <Reveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="gp-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-100 text-[#0F2B5B] flex items-center justify-center shrink-0">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{t.home.contactStripTitle}</h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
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
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#0F2B5B] hover:bg-[#091D3F] text-white rounded-md transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
          >
            {t.home.contactStripCta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
