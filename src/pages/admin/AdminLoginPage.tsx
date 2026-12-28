import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Check, Database, FolderUp, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PROJECT_ID, STORAGE_BUCKET } from '../../types/database';
import { CivicEmblem } from '../../components/CivicEmblem';

export function AdminLoginPage() {
  const { supabaseReady, isAdmin, authLoading, signIn, settings } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F6F9] flex items-center justify-center p-6 text-sm text-slate-600">
        Checking session...
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const envSnippet = `VITE_SUPABASE_URL="https://YOUR-PROJECT-REF.supabase.co"\nVITE_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"\nVITE_PROJECT_ID="${PROJECT_ID}"`;

  const adminSqlSnippet = `insert into public.admin_users (user_id, email, full_name, role, is_active)\nvalues ('<AUTH_USER_UUID>', '<ADMIN_EMAIL>', 'GP Admin', 'super_admin', true);`;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await signIn(email, password);
    setSubmitting(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col">
      <div className="gp-tricolor-strip w-full" aria-hidden="true" />
      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 shadow-[0_1px_6px_rgba(15,43,91,0.05)]">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <CivicEmblem logoUrl={settings.logo_url} size="sm" />
            <div>
              <span className="block text-sm font-bold text-[#0F2B5B]">
                {settings.gp_name_en} Gram Panchayat
              </span>
              <span className="block text-xs text-slate-500">Admin Portal</span>
            </div>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F2B5B] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to website
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 gp-animate-in">
        {!supabaseReady ? (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-md p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <Database className="h-6 w-6 text-[#0F2B5B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h1 className="text-xl font-bold text-[#0F2B5B]">
                    Connect your isolated Supabase project
                  </h1>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-3xl">
                    This website is built for real Supabase Auth, PostgreSQL, and Storage with zero
                    fake official data. Complete the 4 steps below using a dedicated Supabase project
                    strictly for <span className="font-semibold text-slate-900">Gundavali Gram Panchayat</span>{' '}
                    (<span className="font-mono text-xs">{PROJECT_ID}</span>).
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                <div className="border-t border-slate-200 pt-5">
                  <h2 className="text-sm font-semibold text-slate-900">
                    1. Create a separate Supabase project &amp; run SQL files
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    In Supabase Dashboard → SQL Editor, run <span className="font-mono">supabase/schema.sql</span>{' '}
                    first, then run <span className="font-mono">supabase/storage.sql</span> to create
                    the isolated bucket <span className="font-mono">{STORAGE_BUCKET}</span> with row-level security.
                  </p>
                </div>

                <div className="border-t border-slate-200 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      2. Add environment variables
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleCopy('env', envSnippet)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F2B5B] hover:underline"
                    >
                      {copiedKey === 'env' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === 'env' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Paste your project URL and public <span className="font-mono">anon</span> key in your environment settings (never use the <span className="font-mono">service_role</span> key in the browser).
                  </p>
                  <pre className="mt-2 bg-slate-900 text-slate-100 rounded p-3 text-xs font-mono overflow-x-auto">
                    {envSnippet}
                  </pre>
                </div>

                <div className="border-t border-slate-200 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      3. Create your first administrator account
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleCopy('adminsql', adminSqlSnippet)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F2B5B] hover:underline"
                    >
                      {copiedKey === 'adminsql' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedKey === 'adminsql' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Create a user in Supabase Auth → Users, copy their User UUID, and insert them into <span className="font-mono">public.admin_users</span>:
                  </p>
                  <pre className="mt-2 bg-slate-900 text-slate-100 rounded p-3 text-xs font-mono overflow-x-auto">
                    {adminSqlSnippet}
                  </pre>
                </div>

                <div className="border-t border-slate-200 pt-5 flex items-start gap-3">
                  <FolderUp className="h-5 w-5 text-[#1B6B3A] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      4. Upload all village photos &amp; ZIP files in bulk
                    </h2>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      Once connected and signed in here, open <span className="font-semibold">Gallery &amp; Bulk Upload</span> in the Admin Dashboard. You can drop a <span className="font-mono">.zip</span> archive, choose an entire folder, or upload batches of photos &amp; PDFs directly into Supabase Storage — completely bypassing chat upload limits.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-md p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-[#0F2B5B]">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <h1 className="text-xl font-bold">Administrator Sign In</h1>
            </div>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Authorized administrators only. Access is enforced by Supabase Authentication and row-level security for project <span className="font-mono">{PROJECT_ID}</span>.
            </p>

            {error && (
              <div className="mt-4 bg-red-50 border border-red-200 text-red-800 rounded px-3.5 py-2.5 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Email address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-[#0F2B5B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded focus:border-[#0F2B5B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F2B5B] hover:bg-[#0A1F42] disabled:opacity-60 rounded transition-colors"
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#1B6B3A] shrink-0" aria-hidden="true" />
              <span>Protected single-client administrator access</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
