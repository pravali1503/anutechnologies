import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Menu, X } from 'lucide-react';

interface NavbarProps {
  onEnquireClick: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'About Us', href: '#about', id: 'about' },
  { label: 'Courses', href: '#courses', id: 'courses' },
  { label: 'Gallery', href: '#gallery', id: 'gallery' },
  { label: 'Why Choose Us', href: '#why-choose-us', id: 'why-choose-us' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export default function Navbar({ onEnquireClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.4, 0.7] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-200 ${
        scrolled || mobileOpen
          ? 'bg-white/95 backdrop-blur-md border-b border-[#dde6f2] shadow-[0_6px_24px_-16px_rgba(11,27,59,0.22)]'
          : 'bg-[#08142e]/90 backdrop-blur-sm border-b border-white/10'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#home');
          }}
          className={`flex items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-[17px] font-bold tracking-tight transition-colors ${
            scrolled || mobileOpen ? 'text-[#0b1b3b]' : 'text-white'
          }`}
        >
          <span
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg font-display text-sm font-bold tracking-tight transition-colors ${
              scrolled || mobileOpen
                ? 'bg-[#0b1b3b] text-white'
                : 'bg-[#2563eb] text-white'
            }`}
            aria-hidden="true"
          >
            AT
          </span>
          <span>ANU TECHNOLOGIES</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
                className={`relative py-1 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  scrolled || mobileOpen
                    ? isActive
                      ? 'text-[#1d4ed8]'
                      : 'text-slate-600 hover:text-[#0b1b3b]'
                    : isActive
                      ? 'text-white'
                      : 'text-blue-100/80 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full transition-transform duration-200 origin-left ${
                    scrolled || mobileOpen ? 'bg-[#1d4ed8]' : 'bg-[#60a5fa]'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onEnquireClick();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1d4ed8] px-5 py-2.5 text-[14px] font-semibold text-white transition-all duration-200 hover:bg-[#1e40af] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] whitespace-nowrap shrink-0 shadow-[0_8px_20px_-8px_rgba(29,78,216,0.55)] cursor-pointer"
          >
            Enquire Now
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg transition-colors cursor-pointer ${
              scrolled || mobileOpen
                ? 'text-[#0b1b3b] hover:bg-slate-100'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#dde6f2] bg-white">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.href);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#eff6ff] text-[#1d4ed8]'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#0b1b3b]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnquireClick();
              }}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1d4ed8] px-5 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#1e40af] cursor-pointer"
            >
              Enquire Now
            </button>
            <Link
              to="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="mt-1 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#dde6f2] px-5 py-2.5 text-[14px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0b1b3b]"
            >
              <Lock className="h-4 w-4" />
              Admin Login
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
