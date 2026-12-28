import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY } from '../lib/i18n';

interface PageHeaderProps {
  title: string;
  description?: string;
  sectionLabel?: string;
}

export function PageHeader({ title, description, sectionLabel }: PageHeaderProps) {
  const { language } = useApp();
  const t = COPY[language].nav;

  return (
    <div className="bg-white border-b border-slate-200 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0F2B5B] via-[#1B6B3A] to-[#C98A18] opacity-80"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 gp-animate-in">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
          <Link to="/" className="hover:text-[#0F2B5B] transition-colors">
            {t.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span className="text-slate-700 font-medium">{sectionLabel || title}</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2B5B] tracking-tight text-balance">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
