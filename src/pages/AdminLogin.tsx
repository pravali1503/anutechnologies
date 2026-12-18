import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { AdminAuthError, useAuth } from '../context/AuthContext';
import { getFriendlyErrorMessage } from '../lib/firebase';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    authReady,
    isAdmin,
    checkingAdmin,
    loginWithEmail,
    loginWithGoogle,
    sendVerificationForOwner,
    resetAdminPassword,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const locationState = location.state as
    | { from?: string; reason?: string }
    | null;

  useEffect(() => {
    document.title = 'Admin Login | ANU Technologies';
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) robotsMeta.setAttribute('content', 'noindex, nofollow');
  }, []);

  useEffect(() => {
    if (authReady && !checkingAdmin && user && isAdmin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [authReady, checkingAdmin, user, isAdmin, navigate]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setNeedsVerification(false);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      if (error instanceof AdminAuthError && error.code === 'email-unverified') {
        setNeedsVerification(true);
      }
      setErrorMsg(getFriendlyErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendVerification = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim() || !password) {
      setErrorMsg('Enter your owner email and password above to send the verification link.');
      return;
    }
    setSendingVerify(true);
    try {
      await sendVerificationForOwner(email, password);
      setNeedsVerification(false);
      setSuccessMsg(
        'Verification email sent! Open the link in your inbox, verify your address, and then sign in again.'
      );
    } catch (error) {
      setErrorMsg(getFriendlyErrorMessage(error));
    } finally {
      setSendingVerify(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg('Enter your admin email address above, then click Forgot password.');
      return;
    }
    setSendingReset(true);
    try {
      await resetAdminPassword(cleanEmail);
      setSuccessMsg(
        'If this email belongs to an authorized admin account, a password reset link has been sent to your inbox.'
      );
    } catch (error) {
      setErrorMsg(getFriendlyErrorMessage(error));
    } finally {
      setSendingReset(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    setNeedsVerification(false);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      if (error instanceof AdminAuthError && error.code === 'email-unverified') {
        setNeedsVerification(true);
      }
      setErrorMsg(getFriendlyErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  const isBusy = submitting || googleLoading || sendingVerify || sendingReset;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fc] lg:flex-row">
      <div className="relative flex flex-col justify-between overflow-hidden bg-[#08142e] px-6 py-10 text-white sm:px-12 lg:w-[46%] lg:p-14">
        <div
          className="pointer-events-none absolute inset-0 hero-grid-pattern opacity-60"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#2563eb]/30 blur-[100px]"
          aria-hidden="true"
        />

        <div className="relative">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-[18px] font-bold tracking-tight text-white"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563eb] text-sm font-bold text-white">
              AT
            </span>
            ANU TECHNOLOGIES
          </Link>
        </div>

        <div className="relative my-12 max-w-md lg:my-0">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-blue-200">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-6 font-display text-[clamp(1.8rem,3vw,2.4rem)] font-bold leading-tight tracking-tight text-white">
            Secure Content Management System
          </h1>
          <p className="mt-4 text-[15px] leading-[1.7] text-blue-100/80">
            Manage gallery photographs, courses, student review moderation,
            enquiries, contact information, and website copy in one protected
            workspace.
          </p>
        </div>

        <div className="relative text-[13px] text-blue-200/70">
          Authorized administrator access only. Public registration is disabled.
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 transition-colors hover:text-[#1d4ed8]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Website
          </Link>

          <div className="rounded-2xl border border-[#dde6f2] bg-white p-7 shadow-[0_24px_50px_-28px_rgba(11,27,59,0.22)] sm:p-8">
            <h2 className="font-display text-[24px] font-bold text-[#0b1b3b]">
              Admin Sign In
            </h2>
            <p className="mt-1.5 text-[14px] text-slate-500">
              Sign in with the authorized ANU Technologies owner account.
            </p>

            {locationState?.reason === 'auth-required' && !errorMsg && !successMsg && (
              <div
                role="status"
                className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-[13px] font-medium text-[#1e40af]"
              >
                Please sign in with an authorized administrator account to open the dashboard.
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 space-y-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700"
              >
                <p>{errorMsg}</p>
                {needsVerification && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleSendVerification}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-[12px] font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60 cursor-pointer"
                  >
                    {sendingVerify ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Mail className="h-3.5 w-3.5" />
                    )}
                    {sendingVerify ? 'Sending...' : 'Send verification email'}
                  </button>
                )}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] font-medium text-emerald-800"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[13px] font-semibold text-[#0b1b3b]"
                >
                  Admin Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@anutechnologies.com"
                    className="w-full rounded-lg border border-[#cfdbe9] bg-white py-2.5 pl-10 pr-4 text-[14px] text-slate-900 outline-none transition-all focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="admin-password"
                    className="block text-[13px] font-semibold text-[#0b1b3b]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleForgotPassword}
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#1d4ed8] hover:underline disabled:opacity-60 cursor-pointer"
                  >
                    {sendingReset ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <KeyRound className="h-3 w-3" />
                    )}
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border border-[#cfdbe9] bg-white py-2.5 pl-10 pr-11 text-[14px] text-slate-900 outline-none transition-all focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-5 py-2.5 text-[15px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(29,78,216,0.55)] transition-colors hover:bg-[#1e40af] disabled:opacity-65 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? 'Signing In...' : 'Sign In with Email'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e2e8f0]" />
              <span className="text-[12px] font-medium text-slate-400">OR</span>
              <div className="h-px flex-1 bg-[#e2e8f0]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isBusy}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-lg border border-[#cfdbe9] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0b1b3b] transition-colors hover:border-[#93c5fd] hover:bg-[#f4f7fc] disabled:opacity-65 cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#1d4ed8]" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              {googleLoading ? 'Signing In...' : 'Sign in with Google'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
