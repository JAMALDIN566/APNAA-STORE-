import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';
import {
  ADMIN_SQL_SETUP_SCRIPT,
  DEFAULT_SUPABASE_URL,
  getSupabaseClient,
  getSupabaseConfig,
  setRuntimeSupabaseConfig,
  verifyAdminAccess,
} from '../../lib/supabaseClient';
import { testSupabaseConnection } from '../../services/storeService';
import { BrandLogo } from '../BrandLogo';

interface AdminLoginProps {
  initialError?: string;
  onAuthenticated: (email: string) => void;
  onBackToStorefront: () => void;
}

export function AdminLogin({
  initialError = '',
  onAuthenticated,
  onBackToStorefront,
}: AdminLoginProps) {
  const initialConfig = getSupabaseConfig();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError);

  const [showSetup, setShowSetup] = useState(initialConfig.source === 'unconfigured');
  const [supabaseUrl, setSupabaseUrl] = useState(initialConfig.url || DEFAULT_SUPABASE_URL);
  const [supabaseKey, setSupabaseKey] = useState(initialConfig.anonKey);
  const [testingDb, setTestingDb] = useState(false);
  const [dbFeedback, setDbFeedback] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter your admin email and password.');
      return;
    }

    const client = getSupabaseClient();
    if (!client) {
      setShowSetup(true);
      setErrorMsg('Connect your Supabase project URL & Anon Key below before signing in.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await client.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInError) {
        setErrorMsg(signInError.message);
        return;
      }

      const access = await verifyAdminAccess();
      if (!access.isAdmin || !access.email) {
        if (access.needsSchemaUpdate) {
          setShowSetup(true);
        }
        setErrorMsg(access.error || 'Admin access denied for this account.');
        return;
      }

      setPassword('');
      onAuthenticated(access.email);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAndTestConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    setTestingDb(true);
    setDbFeedback('');
    setRuntimeSupabaseConfig(supabaseUrl, supabaseKey);
    const result = await testSupabaseConnection();
    setDbFeedback(result.message);
    if (result.connected) {
      setErrorMsg('');
    }
    setTestingDb(false);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(ADMIN_SQL_SETUP_SCRIPT);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setCopiedSql(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F7F7F5] px-4 py-10 text-[#191919]">
      <div className="mx-auto w-full max-w-md">
        {/* Top Brand Card */}
        <div className="mb-6 flex items-center justify-between">
          <div className="rounded-xl bg-[#191919] px-4 py-2.5 shadow-sm">
            <BrandLogo variant="admin" />
          </div>

          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#EFEFEF] bg-white px-3.5 text-xs font-semibold text-[#191919] transition-colors hover:border-[#191919]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Storefront</span>
          </button>
        </div>

        {/* Main Sign-In Card */}
        <div className="rounded-2xl border border-[#EFEFEF] bg-white p-6 shadow-[0_12px_36px_rgba(25,25,25,0.06)] sm:p-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5A0A]/10 text-[#FF5A0A]">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#191919]">
                Admin Sign In
              </h2>
              <p className="text-xs text-[#707070]">
                Protected access for {SITE_CONFIG.brandName} catalog &amp; orders
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#D63333]/25 bg-[#D63333]/8 p-3.5 text-xs text-[#B91C1C]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="leading-relaxed">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleSignIn(e)} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#191919]">
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3.5 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-[#191919]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] pl-3.5 pr-11 text-sm text-[#191919] placeholder:text-[#707070]/60 focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#707070] hover:text-[#191919]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF5A0A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E94700] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Access...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Sign In to Admin Panel</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-[#EFEFEF] pt-4 text-center">
            <button
              type="button"
              onClick={() => setShowSetup((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#707070] transition-colors hover:text-[#191919]"
            >
              <Database className="h-3.5 w-3.5 text-[#FF5A0A]" />
              <span>{showSetup ? 'Hide Supabase Setup & SQL' : 'Supabase Setup & Connection'}</span>
            </button>
          </div>
        </div>

        {/* Expandable Supabase Auth & Connection Helper */}
        {showSetup && (
          <div className="mt-4 rounded-2xl border border-[#EFEFEF] bg-white p-5 text-xs shadow-sm sm:p-6">
            <p className="font-semibold uppercase tracking-wider text-[#E94700]">
              Admin Auth Setup Guide
            </p>
            <ol className="mt-2.5 list-decimal space-y-1.5 pl-4 leading-relaxed text-[#707070]">
              <li>
                Copy and run the SQL script below in{' '}
                <strong className="text-[#191919]">Supabase Dashboard → SQL Editor</strong> to
                enable Admin-only Row-Level Security.
              </li>
              <li>
                Create your admin login in{' '}
                <strong className="text-[#191919]">
                  Supabase → Authentication → Users → Add User
                </strong>{' '}
                (check <em>Auto Confirm User</em>) using an email listed in{' '}
                <code className="rounded bg-[#F7F7F5] px-1 py-0.5 text-[#191919]">
                  public.admin_users
                </code>
                .
              </li>
            </ol>

            <div className="mt-3 flex items-center justify-between rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3 py-2">
              <span className="font-medium text-[#191919]">supabase_schema.sql</span>
              <button
                type="button"
                onClick={() => void handleCopySql()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#191919] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#FF5A0A]"
              >
                {copiedSql ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Copied SQL</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy SQL Script</span>
                  </>
                )}
              </button>
            </div>

            {initialConfig.source !== 'env' && (
              <form
                onSubmit={(e) => void handleSaveAndTestConnection(e)}
                className="mt-4 space-y-3 border-t border-[#EFEFEF] pt-4"
              >
                <p className="font-semibold text-[#191919]">Runtime Supabase Connection</p>
                <input
                  type="url"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  placeholder="https://xxxx.supabase.co"
                  aria-label="Supabase URL"
                  className="h-10 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3 text-xs text-[#191919] focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                />
                <input
                  type="password"
                  value={supabaseKey}
                  onChange={(e) => setSupabaseKey(e.target.value)}
                  placeholder="Supabase Anon / Publishable Key"
                  aria-label="Supabase Anon Key"
                  className="h-10 w-full rounded-lg border border-[#EFEFEF] bg-[#F7F7F5] px-3 text-xs text-[#191919] focus:border-[#FF5A0A] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={testingDb}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#191919] px-4 text-xs font-semibold text-white hover:bg-[#2c2c2c] disabled:opacity-60"
                >
                  {testingDb && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save &amp; Test Connection</span>
                </button>
                {dbFeedback && <p className="text-[11px] text-[#707070]">{dbFeedback}</p>}
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
