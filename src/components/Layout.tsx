import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronRight, ChevronUp, Globe, Lock, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, NAV_ITEMS, localizedText } from '../lib/i18n';
import { safeUrl } from '../lib/supabase';
import { CivicEmblem } from './CivicEmblem';

export function Layout({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, fontScale, setFontScale, settings, isAdmin } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = COPY[language];
  const gpName = localizedText(language, settings.gp_name_en, settings.gp_name_mr) || 'Gundavali';
  const officeAddress = localizedText(language, settings.office_address_en, settings.office_address_mr);
  const officeHours = localizedText(language, settings.office_hours_en, settings.office_hours_mr);

  const socialLinks = [
    {
      name: 'Facebook',
      url: safeUrl(settings.facebook_url),
      icon: (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
    {
      name: 'X',
      url: safeUrl(settings.twitter_url),
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'Instagram',
      url: safeUrl(settings.instagram_url),
      icon: (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: 'YouTube',
      url: safeUrl(settings.youtube_url),
      icon: (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
          <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
        </svg>
      ),
    },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F6FA] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#0F2B5B] focus:text-white focus:px-4 focus:py-2 focus:rounded"
      >
        {t.skipToContent}
      </a>

      {/* Top tricolor hairline + utility bar */}
      <div className="gp-tricolor-strip w-full" aria-hidden="true" />
      <div className="bg-[#091D3F] text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 truncate">
            <span className="truncate font-medium">
              {settings.taluka}, {settings.district}, {settings.state}
            </span>
            <span className="hidden sm:inline text-slate-500" aria-hidden="true">·</span>
            <span className="hidden sm:inline text-slate-300 truncate">{t.officialPortal}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden md:flex items-center gap-1" role="group" aria-label={t.textSize}>
              {(['normal', 'large', 'xlarge'] as const).map((scale, i) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setFontScale(scale)}
                  className={`px-1.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                    fontScale === scale
                      ? 'bg-white/20 text-white font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                  aria-pressed={fontScale === scale}
                >
                  {i === 0 ? 'A' : i === 1 ? 'A+' : 'A++'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  language === 'en' ? 'bg-white text-[#091D3F] font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={language === 'en'}
              >
                English
              </button>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-2 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  language === 'mr' ? 'bg-white text-[#091D3F] font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={language === 'mr'}
              >
                मराठी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main sticky identity band with prominent official logo */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-[0_1px_8px_rgba(15,43,91,0.06)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 sm:gap-4 min-w-0 group">
            <CivicEmblem
              logoUrl={settings.logo_url}
              size="md"
              alt={`${gpName} ${t.gramPanchayatLabel}`}
            />
            <div className="min-w-0">
              <span className="block text-lg sm:text-2xl font-bold text-[#0F2B5B] leading-tight tracking-tight truncate group-hover:text-[#1A4080] transition-colors">
                {language === 'mr'
                  ? `${t.gramPanchayatLabel} ${gpName}`
                  : `${gpName} ${t.gramPanchayatLabel}`}
              </span>
              <span className="block text-xs sm:text-[13px] text-slate-600 mt-0.5 truncate">
                {t.talukaLabel}: {settings.taluka} · {t.districtLabel}: {settings.district} · {settings.state}
                {settings.establishment_date ? ` · Est. ${settings.establishment_date}` : ''}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={isAdmin ? '/admin' : '/admin/login'}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B6B3A] hover:bg-[#15572f] rounded-md shadow-sm transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {isAdmin ? t.adminPanel : t.adminLogin}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Primary navy navigation bar (Home + exact 9 public pages) */}
        <nav aria-label="Primary navigation" className="hidden lg:block bg-[#0F2B5B] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-0.5 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `gp-nav-link px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'is-active bg-[#091D3F]/80 text-white'
                      : 'text-slate-100 hover:bg-[#1A4080]/70 hover:text-white'
                  }`
                }
              >
                {t.nav[item.key]}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden gp-animate-fade bg-[#0F2B5B] text-white border-t border-[#1A4080]"
          >
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                      isActive ? 'bg-[#091D3F] text-white' : 'text-slate-100 hover:bg-[#1A4080]'
                    }`
                  }
                >
                  {t.nav[item.key]}
                </NavLink>
              ))}
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                onClick={() => setMobileOpen(false)}
                className="sm:hidden mt-2 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-md bg-[#1B6B3A] text-white text-sm font-semibold"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {isAdmin ? t.adminPanel : t.adminLogin}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1 gp-animate-fade">
        {children}
      </main>

      {/* Official 3-Column Navy Footer (Inspired by Reference Layout) */}
      <footer className="relative bg-[#0D234A] text-slate-200 mt-16">
        <div className="gp-tricolor-strip w-full" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.15fr_0.95fr] gap-10 lg:gap-0 items-stretch">
            {/* Column 1: Useful Links (2-column list with > chevrons) */}
            <div className="lg:pr-10">
              <h2 className="text-xl font-bold text-white tracking-tight mb-5">
                {t.footer.usefulLinks}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {NAV_ITEMS.filter((item) => item.path !== '/').map((item) => (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className="inline-flex items-center gap-2 text-slate-200 hover:text-white transition-colors group"
                    >
                      <ChevronRight
                        className="h-3.5 w-3.5 text-white/75 group-hover:translate-x-0.5 transition-transform shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.nav[item.key]}</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to={isAdmin ? '/admin' : '/admin/login'}
                    className="inline-flex items-center gap-2 text-slate-200 hover:text-white transition-colors group"
                  >
                    <ChevronRight
                      className="h-3.5 w-3.5 text-white/75 group-hover:translate-x-0.5 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                    <span>{isAdmin ? t.adminPanel : t.adminLogin}</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 2: Ownership & Official Office Information */}
            <div className="lg:border-l lg:border-white/15 lg:px-10 flex flex-col justify-center space-y-3 text-sm">
              <p className="font-semibold text-white text-[15px] leading-snug">
                {t.footer.ownedBy}{' '}
                {language === 'mr'
                  ? `${t.gramPanchayatLabel} ${gpName}`
                  : `${gpName} ${t.gramPanchayatLabel}`}
              </p>

              <p className="text-slate-300 leading-relaxed">
                {officeAddress ||
                  `${t.talukaLabel}: ${settings.taluka}, ${t.districtLabel}: ${settings.district}, ${settings.state}`}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-200">
                {settings.phone_primary && (
                  <a
                    href={`tel:${settings.phone_primary}`}
                    className="underline decoration-white/30 underline-offset-4 hover:decoration-white hover:text-white transition-colors tabular-nums"
                  >
                    {settings.phone_primary}
                  </a>
                )}
                {settings.official_email && (
                  <a
                    href={`mailto:${settings.official_email}`}
                    className="underline decoration-white/30 underline-offset-4 hover:decoration-white hover:text-white transition-colors break-all"
                  >
                    {settings.official_email}
                  </a>
                )}
                {officeHours && <span className="text-slate-300">{officeHours}</span>}
              </div>

              <p className="pt-2 text-xs text-slate-400">
                © {new Date().getFullYear()} {gpName} {t.gramPanchayatLabel}. {t.footer.rights}
              </p>
            </div>

            {/* Column 3: Follow Us (Circular outlined icons) + Gram Panchayat Identity */}
            <div className="lg:border-l lg:border-white/15 lg:pl-10 flex flex-col justify-center">
              <h2 className="text-xl font-bold text-white tracking-tight mb-4">
                {t.footer.followUs}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                {socialLinks.map((social) =>
                  social.url ? (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${gpName} ${t.gramPanchayatLabel} on ${social.name}`}
                      title={social.name}
                      className="h-11 w-11 rounded-full border border-white/65 text-white flex items-center justify-center transition-all duration-200 hover:bg-white hover:text-[#0D234A] hover:border-white hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {social.icon}
                    </a>
                  ) : (
                    <span
                      key={social.name}
                      role="img"
                      aria-label={`${social.name}: ${t.footer.socialLinkSoon}`}
                      title={`${social.name} — ${t.footer.socialLinkSoon}`}
                      className="h-11 w-11 rounded-full border border-white/50 text-white/85 flex items-center justify-center transition-colors duration-200 hover:border-white hover:text-white cursor-default"
                    >
                      {social.icon}
                    </span>
                  )
                )}
              </div>

              {/* Clean Official Identity Strip (below icons, mirroring reference rhythm) */}
              <div className="mt-6 pt-5 border-t border-white/15 flex items-center gap-3 pr-14">
                <CivicEmblem
                  logoUrl={settings.logo_url}
                  size="sm"
                  onDark
                  alt={`${gpName} ${t.gramPanchayatLabel}`}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white leading-tight truncate">
                    {language === 'mr'
                      ? `${t.gramPanchayatLabel} ${gpName}`
                      : `${gpName} ${t.gramPanchayatLabel}`}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5 truncate">
                    {settings.taluka}, {settings.district}, {settings.state}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-right square Back to Top button matching reference */}
        <button
          type="button"
          onClick={scrollToTop}
          aria-label={t.footer.backToTop}
          title={t.footer.backToTop}
          className="absolute bottom-5 right-5 h-11 w-11 rounded-md border border-white/45 bg-[#1A3566] hover:bg-[#1B6B3A] text-white flex items-center justify-center shadow-md transition-all duration-200 hover:-translate-y-0.5"
        >
          <ChevronUp className="h-5 w-5" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
