import { Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COPY } from '../lib/i18n';

interface EmptyStateCardProps {
  title?: string;
  body?: string;
}

export function EmptyStateCard({ title, body }: EmptyStateCardProps) {
  const { language } = useApp();
  const t = COPY[language].common;

  return (
    <div className="bg-white border border-slate-200 rounded-md px-6 py-10 text-center">
      <div className="mx-auto h-11 w-11 rounded-full bg-slate-100 flex items-center justify-center text-[#0F2B5B]">
        <Info className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">
        {title || t.awaitingUpdateTitle}
      </h3>
      <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
        {body || t.awaitingUpdateBody}
      </p>
    </div>
  );
}
