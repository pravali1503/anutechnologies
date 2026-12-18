import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { CONTACT_INFO, HERO_SHOWCASE_IMAGES } from '../data/siteData';
import { CmsContactSettings, CmsSiteSettings } from '../services/cmsService';

interface HeroProps {
  siteSettings: CmsSiteSettings;
  contactSettings: CmsContactSettings;
  onExploreCourses: () => void;
  onContactClick: () => void;
}

export default function Hero({
  siteSettings,
  contactSettings,
  onExploreCourses,
  onContactClick,
}: HeroProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const currentImage = HERO_SHOWCASE_IMAGES[activeSlide];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#08142e] pt-[72px] text-white"
    >
      <div
        className="pointer-events-none absolute inset-0 hero-grid-pattern opacity-70"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] h-[560px] w-[560px] rounded-full bg-[#1d4ed8]/25 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-[-160px] left-[-10%] h-[420px] w-[420px] rounded-full bg-[#2563eb]/20 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-[13px] font-medium tracking-wide text-blue-200/90">
              Narsipatnam
              <span className="mx-2 text-blue-400/70" aria-hidden="true">
                ·
              </span>
              Computer Education &amp; Training
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.2rem,4.1vw,3.55rem)] font-bold leading-[1.12] tracking-[-0.025em] text-white [text-wrap:balance]">
              {siteSettings.heroHeading}
            </h1>

            <p className="mt-6 max-w-xl text-[16px] leading-[1.7] text-blue-100/85 sm:text-[17px]">
              {siteSettings.heroDescription}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onExploreCourses}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-6 py-3 text-[15px] font-semibold text-white shadow-[0_14px_30px_-10px_rgba(37,99,235,0.65)] transition-all duration-200 hover:bg-[#1d4ed8] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap cursor-pointer"
              >
                Explore Courses
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={onContactClick}
                className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-white/25 bg-white/5 px-6 py-3 text-[15px] font-semibold text-white backdrop-blur-xs transition-all duration-200 hover:border-white/45 hover:bg-white/10 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap cursor-pointer"
              >
                Contact Us
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-6 text-[13px] text-blue-100/75">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-300 shrink-0" />
                {contactSettings.addressShort}
              </span>
              <span className="hidden sm:inline text-white/25" aria-hidden="true">
                |
              </span>
              <span>{CONTACT_INFO.registrationNote}</span>
            </div>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="group relative flex-1 overflow-hidden rounded-2xl border border-white/15 bg-[#0f234a] shadow-[0_28px_60px_-24px_rgba(0,0,0,0.65)] min-h-[300px] sm:min-h-[380px] lg:min-h-[420px]">
              <img
                src={currentImage.src}
                alt={`${currentImage.caption} – ANU Technologies Narsipatnam`}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061026]/90 via-[#061026]/45 to-transparent px-5 pb-5 pt-16"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 px-5 pb-4 sm:px-6 sm:pb-5">
                <p className="text-[14px] font-medium leading-snug text-white">
                  {currentImage.caption}
                </p>
              </div>
            </div>

            <div
              className="grid grid-cols-3 gap-3"
              role="tablist"
              aria-label="Featured institute photographs"
            >
              {HERO_SHOWCASE_IMAGES.map((img, index) => {
                const isSelected = activeSlide === index;
                return (
                  <button
                    key={img.src}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveSlide(index)}
                    className={`group relative overflow-hidden rounded-xl border text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 cursor-pointer ${
                      isSelected
                        ? 'border-[#60a5fa] ring-1 ring-[#60a5fa]/60'
                        : 'border-white/15 opacity-75 hover:opacity-100 hover:border-white/35'
                    }`}
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#0f234a]">
                      <img
                        src={img.src}
                        alt={`${img.label} at ANU Technologies Narsipatnam`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="bg-[#0b1b3b] px-2.5 py-1.5">
                      <span className="block truncate text-[12px] font-medium text-blue-100">
                        {img.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
