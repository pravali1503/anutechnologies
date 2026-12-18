import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Youtube,
} from 'lucide-react';
import { CONTACT_INFO, CourseItem } from '../data/siteData';
import { CmsContactSettings, CmsCourse, CmsSiteSettings } from '../services/cmsService';

interface FooterProps {
  courses: CmsCourse[];
  contactSettings: CmsContactSettings;
  siteSettings: CmsSiteSettings;
  onSelectCourse: (course: CourseItem) => void;
}

const QUICK_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Courses', href: '#courses' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Why Choose Us', href: '#why-choose-us' },
  { label: 'Reviews', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
];

export default function Footer({
  courses,
  contactSettings,
  siteSettings,
  onSelectCourse,
}: FooterProps) {
  const phoneDigits = contactSettings.phoneDisplay.replace(/\D/g, '');
  const phoneHref = `tel:+91${phoneDigits.slice(-10)}`;
  const whatsappClean = contactSettings.whatsappNumber.replace(/\D/g, '');
  const whatsappHref = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    'Hello ANU Technologies, I would like to enquire about your computer courses.'
  )}`;
  const emailHref = `mailto:${contactSettings.email}`;

  const handleNavClick = (href: string) => {
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="bg-[#061026] text-blue-100/80">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#home');
              }}
              className="inline-flex items-center gap-2.5 font-display text-[19px] font-bold tracking-tight text-white"
            >
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563eb] text-sm font-bold text-white"
                aria-hidden="true"
              >
                AT
              </span>
              {CONTACT_INFO.brandName}
            </a>
            <p className="mt-4 max-w-sm text-[14px] leading-[1.7] text-blue-100/75">
              {siteSettings.footerDescription}
            </p>
            <p className="mt-3 text-[12px] text-blue-300/80">
              {CONTACT_INFO.registrationNote}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp ANU Technologies"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#16a34a] hover:bg-[#16a34a]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={phoneHref}
                aria-label="Call ANU Technologies"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2563eb] hover:bg-[#2563eb]"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href={emailHref}
                aria-label="Email ANU Technologies"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2563eb] hover:bg-[#2563eb]"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={contactSettings.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get directions to ANU Technologies"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2563eb] hover:bg-[#2563eb]"
              >
                <Navigation className="h-4 w-4" />
              </a>
              {contactSettings.facebookUrl && (
                <a
                  href={contactSettings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2563eb] hover:bg-[#2563eb]"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {contactSettings.instagramUrl && (
                <a
                  href={contactSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2563eb] hover:bg-[#2563eb]"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {contactSettings.youtubeUrl && (
                <a
                  href={contactSettings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:border-[#2563eb] hover:bg-[#2563eb]"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-[15px] font-semibold text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-[15px] font-semibold text-white">
              Courses
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[14px]">
              {courses.slice(0, 12).map((course) => (
                <li key={course.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCourse(course)}
                    className="text-left transition-colors hover:text-white cursor-pointer"
                  >
                    {course.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-[15px] font-semibold text-white">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3.5 text-[14px]">
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white tabular-nums"
                >
                  <Phone className="h-4 w-4 shrink-0 text-blue-400" />
                  <span>{contactSettings.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={emailHref}
                  className="inline-flex items-start gap-2.5 break-all transition-colors hover:text-white"
                >
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <span>{contactSettings.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={contactSettings.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2.5 leading-relaxed transition-colors hover:text-white"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <span>{contactSettings.address}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-blue-200/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {CONTACT_INFO.brandName}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Computer Training Institute in Narsipatnam</span>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-400/35 bg-blue-500/15 px-3.5 py-1.5 text-[13px] font-semibold text-blue-100 transition-colors hover:border-[#2563eb] hover:bg-[#1d4ed8] hover:text-white whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
