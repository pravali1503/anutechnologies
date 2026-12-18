import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Phone,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react';
import CoursesManager from '../components/admin/CoursesManager';
import EnquiriesManager from '../components/admin/EnquiriesManager';
import GalleryManager from '../components/admin/GalleryManager';
import ReviewsManager from '../components/admin/ReviewsManager';
import {
  ContactSettingsManager,
  SiteSettingsManager,
} from '../components/admin/SettingsManager';
import { useAuth } from '../context/AuthContext';
import { getFriendlyErrorMessage } from '../lib/firebase';
import {
  CmsContactSettings,
  CmsCourse,
  CmsEnquiry,
  CmsGalleryPhoto,
  CmsReview,
  CmsSiteSettings,
  DEFAULT_CONTACT_SETTINGS,
  DEFAULT_SITE_SETTINGS,
  getContactSettingsAdmin,
  getSiteSettingsAdmin,
  listAllCoursesAdmin,
  listAllEnquiriesAdmin,
  listAllGalleryAdmin,
  listAllReviewsAdmin,
} from '../services/cmsService';

type AdminSection =
  | 'overview'
  | 'gallery'
  | 'courses'
  | 'reviews'
  | 'enquiries'
  | 'contact'
  | 'settings';

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  Icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Dashboard Overview', Icon: LayoutDashboard },
  { id: 'gallery', label: 'Manage Gallery', Icon: Image },
  { id: 'courses', label: 'Manage Courses', Icon: BookOpen },
  { id: 'reviews', label: 'Manage Reviews', Icon: MessageSquareQuote },
  { id: 'enquiries', label: 'Student Enquiries', Icon: Inbox },
  { id: 'contact', label: 'Contact Information', Icon: Phone },
  { id: 'settings', label: 'Website Settings', Icon: Settings },
];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [gallery, setGallery] = useState<CmsGalleryPhoto[]>([]);
  const [courses, setCourses] = useState<CmsCourse[]>([]);
  const [reviews, setReviews] = useState<CmsReview[]>([]);
  const [enquiries, setEnquiries] = useState<CmsEnquiry[]>([]);
  const [contactSettings, setContactSettings] = useState<CmsContactSettings>(
    DEFAULT_CONTACT_SETTINGS
  );
  const [siteSettings, setSiteSettings] = useState<CmsSiteSettings>(
    DEFAULT_SITE_SETTINGS
  );

  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [g, c, r, e, ct, st] = await Promise.all([
        listAllGalleryAdmin(),
        listAllCoursesAdmin(),
        listAllReviewsAdmin(),
        listAllEnquiriesAdmin(),
        getContactSettingsAdmin(),
        getSiteSettingsAdmin(),
      ]);
      setGallery(g);
      setCourses(c);
      setReviews(r);
      setEnquiries(e);
      setContactSettings(ct);
      setSiteSettings(st);
    } catch (error) {
      notify('error', getFriendlyErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    document.title = 'Admin Dashboard | ANU Technologies';
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) robotsMeta.setAttribute('content', 'noindex, nofollow');
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const pendingReviewsCount = reviews.filter((r) => r.status === 'pending').length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;
  const publishedCoursesCount = courses.filter((c) => c.published).length;

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === section)?.label || 'Dashboard';

  return (
    <div className="flex min-h-screen bg-[#f4f7fc] text-slate-900">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#061026]/55 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#08142e] text-blue-100 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-[15px] font-bold tracking-tight text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb] text-xs font-bold text-white">
              AT
            </span>
            ANU CMS
          </Link>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = section === id;
            const badge =
              id === 'reviews'
                ? pendingReviewsCount
                : id === 'enquiries'
                  ? newEnquiriesCount
                  : 0;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSection(id);
                  setSidebarOpen(false);
                }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3.5 text-[14px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1d4ed8] text-white shadow-sm'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>
                {badge > 0 && (
                  <span className="rounded-md bg-white/20 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div className="px-2">
            <p className="text-[11px] text-blue-300/70">Signed in as</p>
            <p className="truncate text-[13px] font-medium text-white">
              {user?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 text-[13px] font-semibold text-white transition-colors hover:bg-red-600/85 hover:border-red-500 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b border-[#dde6f2] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#dde6f2] text-[#0b1b3b] hover:bg-[#f4f7fc] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate font-display text-[19px] font-bold text-[#0b1b3b] sm:text-[21px]">
              {activeNavLabel}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              title="Refresh data"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#dde6f2] bg-white px-3 text-[13px] font-semibold text-slate-700 hover:bg-[#f4f7fc] cursor-pointer"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0b1b3b] px-3.5 text-[13px] font-semibold text-white hover:bg-[#1d4ed8] whitespace-nowrap"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setSection('gallery')}
                  className="rounded-2xl border border-[#dde6f2] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#93c5fd] hover:shadow-md cursor-pointer"
                >
                  <p className="text-[13px] font-medium text-slate-500">
                    Gallery Photos
                  </p>
                  <p className="mt-2 font-display text-[30px] font-bold text-[#0b1b3b] tabular-nums">
                    {gallery.length}
                  </p>
                  <p className="mt-1 text-[12px] text-[#1d4ed8]">
                    Manage photos →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('courses')}
                  className="rounded-2xl border border-[#dde6f2] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#93c5fd] hover:shadow-md cursor-pointer"
                >
                  <p className="text-[13px] font-medium text-slate-500">
                    Courses Published
                  </p>
                  <p className="mt-2 font-display text-[30px] font-bold text-[#0b1b3b] tabular-nums">
                    {publishedCoursesCount}
                    <span className="ml-1 text-[15px] font-medium text-slate-400">
                      / {courses.length}
                    </span>
                  </p>
                  <p className="mt-1 text-[12px] text-[#1d4ed8]">
                    Manage courses →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('reviews')}
                  className="rounded-2xl border border-[#dde6f2] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#93c5fd] hover:shadow-md cursor-pointer"
                >
                  <p className="text-[13px] font-medium text-slate-500">
                    Pending Reviews
                  </p>
                  <p className="mt-2 font-display text-[30px] font-bold text-[#0b1b3b] tabular-nums">
                    {pendingReviewsCount}
                  </p>
                  <p className="mt-1 text-[12px] text-[#1d4ed8]">
                    Moderate reviews →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSection('enquiries')}
                  className="rounded-2xl border border-[#dde6f2] bg-white p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#93c5fd] hover:shadow-md cursor-pointer"
                >
                  <p className="text-[13px] font-medium text-slate-500">
                    New Enquiries
                  </p>
                  <p className="mt-2 font-display text-[30px] font-bold text-[#0b1b3b] tabular-nums">
                    {newEnquiriesCount}
                  </p>
                  <p className="mt-1 text-[12px] text-[#1d4ed8]">
                    View enquiries →
                  </p>
                </button>
              </div>

              <div className="rounded-2xl border border-[#dde6f2] bg-white p-6">
                <h2 className="font-display text-[18px] font-bold text-[#0b1b3b]">
                  Quick Setup Checklist
                </h2>
                <p className="mt-1 text-[14px] text-slate-600">
                  Your live website stays populated with the built-in defaults
                  until you import or add items in Firestore.
                </p>
                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-[#f8fafd] p-4">
                    <h3 className="text-[14px] font-semibold text-[#0b1b3b]">
                      1. Gallery &amp; Courses
                    </h3>
                    <p className="mt-1 text-[13px] text-slate-600">
                      Open <strong>Manage Gallery</strong> or{' '}
                      <strong>Manage Courses</strong> to import the existing
                      photos/courses into Firestore or add new ones directly.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#f8fafd] p-4">
                    <h3 className="text-[14px] font-semibold text-[#0b1b3b]">
                      2. Reviews &amp; Enquiries
                    </h3>
                    <p className="mt-1 text-[13px] text-slate-600">
                      Public visitors can submit reviews (Pending) and enquiries
                      immediately. Approve reviews before they appear live.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'gallery' && (
            <GalleryManager
              photos={gallery}
              loading={loading}
              onRefresh={loadAll}
              onNotify={notify}
            />
          )}

          {section === 'courses' && (
            <CoursesManager
              courses={courses}
              loading={loading}
              onRefresh={loadAll}
              onNotify={notify}
            />
          )}

          {section === 'reviews' && (
            <ReviewsManager
              reviews={reviews}
              loading={loading}
              onRefresh={loadAll}
              onNotify={notify}
            />
          )}

          {section === 'enquiries' && (
            <EnquiriesManager
              enquiries={enquiries}
              loading={loading}
              onRefresh={loadAll}
              onNotify={notify}
            />
          )}

          {section === 'contact' && (
            <ContactSettingsManager
              initialData={contactSettings}
              loading={loading}
              onSaved={(next) => setContactSettings(next)}
              onNotify={notify}
            />
          )}

          {section === 'settings' && (
            <SiteSettingsManager
              initialData={siteSettings}
              loading={loading}
              onSaved={(next) => setSiteSettings(next)}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 text-[13px] font-medium shadow-xl ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-white text-emerald-800'
              : 'border-red-200 bg-white text-red-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
