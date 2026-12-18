import { ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, authReady, isAdmin, checkingAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!authReady || checkingAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f7fc] text-[#0b1b3b]">
        <Loader2 className="h-7 w-7 animate-spin text-[#1d4ed8]" />
        <p className="mt-3 text-[14px] font-medium text-slate-600">
          Verifying admin session...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname, reason: 'auth-required' }}
      />
    );
  }

  if (!isAdmin) {
    const handleSwitchAccount = async () => {
      await logout();
      navigate('/admin/login', { replace: true });
    };

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7fc] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#dde6f2] bg-white p-8 text-center shadow-[0_24px_50px_-28px_rgba(11,27,59,0.2)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-[22px] font-bold text-[#0b1b3b]">
            Access Denied
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
            The account{' '}
            <span className="font-semibold text-[#0b1b3b]">
              {user.email || 'currently signed in'}
            </span>{' '}
            is not authorized to access the ANU Technologies Admin Dashboard.
          </p>
          <p className="mt-2 text-[13px] text-slate-500">
            Only approved institute administrator accounts can view or edit website
            content.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e40af] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out &amp; Switch
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#cfdbe9] bg-white px-4 py-2 text-[14px] font-semibold text-[#0b1b3b] transition-colors hover:bg-[#f4f7fc]"
            >
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
