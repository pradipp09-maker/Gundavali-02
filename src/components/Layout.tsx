import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Lock, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY, NAV_ITEMS, localizedText } from '../lib/i18n';
import { PROJECT_ID } from '../types/database';
import { CivicEmblem } from './CivicEmblem';

export function Layout({ children }: { children: React.ReactNode }) {
  const { language, setLanguage, fontScale, setFontScale, settings, isAdmin } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = COPY[language];
  const gpName = localizedText(language, settings.gp_name_en, settings.gp_name_mr) || 'Gundavali';
  const officeAddress = localizedText(language, settings.office_address_en, settings.office_address_mr);
  const officeHours = localizedText(language, settings.office_hours_en, settings.office_hours_mr);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#0F2B5B] focus:text-white focus:px-4 focus:py-2 focus:rounded"
      >
        {t.skipToContent}
      </a>

      {/* Top tricolor hairline + utility bar */}
      <div className="gp-tricolor-strip w-full" aria-hidden="true" />
      <div className="bg-slate-900 text-slate-200 text-xs border-b border-slate-800">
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
              <button
                type="button"
                onClick={() => setFontScale('normal')}
                className={`px-1.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  fontScale === 'normal' ? 'bg-slate-700 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={fontScale === 'normal'}
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontScale('large')}
                className={`px-1.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  fontScale === 'large' ? 'bg-slate-700 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={fontScale === 'large'}
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setFontScale('xlarge')}
                className={`px-1.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  fontScale === 'xlarge' ? 'bg-slate-700 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={fontScale === 'xlarge'}
              >
                A++
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-1.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  language === 'en' ? 'bg-white text-slate-900 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={language === 'en'}
              >
                English
              </button>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`px-1.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                  language === 'mr' ? 'bg-white text-slate-900 font-semibold' : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={language === 'mr'}
              >
                मराठी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main identity band */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3.5 min-w-0">
            <CivicEmblem logoUrl={settings.logo_url} size="md" alt={`${gpName} ${t.gramPanchayatLabel}`} />
            <div className="min-w-0">
              <span className="block text-lg sm:text-xl font-bold text-[#0F2B5B] leading-tight truncate">
                {language === 'mr' ? `${t.gramPanchayatLabel} ${gpName}` : `${gpName} ${t.gramPanchayatLabel}`}
              </span>
              <span className="block text-xs sm:text-sm text-slate-600 mt-0.5 truncate">
                {t.talukaLabel}: {settings.taluka} · {t.districtLabel}: {settings.district} · {settings.state}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={isAdmin ? '/admin' : '/admin/login'}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B6B3A] hover:bg-[#15572f] rounded transition-colors whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {isAdmin ? t.adminPanel : t.adminLogin}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Primary navy navigation bar (Home + exact 9 public pages) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:block bg-[#0F2B5B] text-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-3 text-[13px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#86EFAC] bg-[#0A1F42] text-white'
                      : 'border-transparent text-slate-100 hover:bg-[#1A3F7E] hover:text-white'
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
            className="lg:hidden bg-[#0F2B5B] text-white border-t border-[#1A3F7E]"
          >
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#0A1F42] text-white'
                        : 'text-slate-100 hover:bg-[#1A3F7E]'
                    }`
                  }
                >
                  {t.nav[item.key]}
                </NavLink>
              ))}
              <Link
                to={isAdmin ? '/admin' : '/admin/login'}
                onClick={() => setMobileOpen(false)}
                className="sm:hidden mt-2 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded bg-[#1B6B3A] text-white text-sm font-semibold"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                {isAdmin ? t.adminPanel : t.adminLogin}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Official Navy Footer */}
      <footer className="bg-[#0A1F42] text-slate-200 mt-14">
        <div className="gp-tricolor-strip w-full" aria-hidden="true" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="flex items-center gap-3">
              <CivicEmblem logoUrl={settings.logo_url} size="sm" alt={`${gpName} ${t.gramPanchayatLabel}`} />
              <div>
                <h2 className="text-base font-semibold text-white">
                  {language === 'mr' ? `${t.gramPanchayatLabel} ${gpName}` : `${gpName} ${t.gramPanchayatLabel}`}
                </h2>
                <p className="text-xs text-slate-300">
                  {settings.taluka}, {settings.district}, {settings.state}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-sm">
              {t.footer.disclaimer}
            </p>
            <p className="mt-4 text-xs text-slate-400 font-mono tabular-nums">
              {t.footer.projectIdLabel}: {PROJECT_ID}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.linksCol}</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {NAV_ITEMS.filter((item) => item.path !== '/').map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {t.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">{t.footer.contactCol}</h3>
            <dl className="space-y-2.5 text-sm text-slate-300">
              <div>
                <dt className="text-xs text-slate-400">{t.common.address}</dt>
                <dd>{officeAddress || `${t.talukaLabel}: ${settings.taluka}, ${t.districtLabel}: ${settings.district}, ${settings.state}`}</dd>
              </div>
              {settings.phone_primary && (
                <div>
                  <dt className="text-xs text-slate-400">{t.common.phone}</dt>
                  <dd className="tabular-nums">{settings.phone_primary}</dd>
                </div>
              )}
              {settings.official_email && (
                <div>
                  <dt className="text-xs text-slate-400">{t.common.email}</dt>
                  <dd className="break-all">{settings.official_email}</dd>
                </div>
              )}
              {officeHours && (
                <div>
                  <dt className="text-xs text-slate-400">{t.common.officeHours}</dt>
                  <dd>{officeHours}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} {gpName} {t.gramPanchayatLabel}. {t.footer.rights}
            </p>
            <Link to="/admin/login" className="text-slate-300 hover:text-white transition-colors">
              {t.adminLogin}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
