import { Eye, Layers, Target } from 'lucide-react';
import { CONTACT_INFO } from '../data/siteData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { CmsSiteSettings } from '../services/cmsService';

interface AboutSectionProps {
  siteSettings: CmsSiteSettings;
  courseCount: number;
}

export default function AboutSection({ siteSettings, courseCount }: AboutSectionProps) {
  const { ref, isVisible } = useScrollReveal();

  const pillars = [
    {
      title: 'Our Mission',
      description: siteSettings.mission,
      Icon: Target,
    },
    {
      title: 'Our Vision',
      description: siteSettings.vision,
      Icon: Eye,
    },
    {
      title: 'Our Approach',
      description: siteSettings.approach,
      Icon: Layers,
    },
  ];

  const highlights = [
    {
      value: String(courseCount),
      label: 'Core Programs',
      detail: 'Programming, office, accounting & design',
    },
    {
      value: 'Govt. of AP',
      label: 'Institute Recognition',
      detail: 'Reg. 327/2016 as shown on campus banner',
    },
    {
      value: 'Lab First',
      label: 'Practical Format',
      detail: 'Guided classroom & desktop lab sessions',
    },
    {
      value: 'Main Road',
      label: 'Central Campus',
      detail: 'SKPT Building, Narsipatnam 531116',
    },
  ];

  return (
    <section id="about" className="bg-white py-20 sm:py-24">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-[13px] font-semibold tracking-wide text-[#1d4ed8]">
              About ANU Technologies
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1b3b] [text-wrap:balance]">
              Who We Are
            </h2>
            <p className="mt-5 text-[16px] leading-[1.75] text-slate-600">
              {siteSettings.aboutDescription}
            </p>
            {siteSettings.aboutExtended && (
              <p className="mt-4 text-[15px] leading-[1.75] text-slate-600">
                {siteSettings.aboutExtended}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#dde6f2] pt-6 text-[13px] text-slate-600">
              <span className="font-medium text-[#0b1b3b]">
                {CONTACT_INFO.registrationNote}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span>Practical Classroom &amp; Lab Training</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="group overflow-hidden rounded-2xl border border-[#dde6f2] bg-[#f4f7fc] sm:col-span-2 aspect-[16/9]">
              <img
                src="/assets/aistudio/2_cc58d12b.webp"
                alt="ANU Technologies Computer Training Institute in Narsipatnam exterior view at SKPT Building, Main Road"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
            <div className="group overflow-hidden rounded-2xl border border-[#dde6f2] bg-[#f4f7fc] aspect-[4/3]">
              <img
                src="/assets/aistudio/9_fe8f6b11.webp"
                alt="Students attending computer education classes at ANU Technologies Narsipatnam"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
            <div className="group overflow-hidden rounded-2xl border border-[#dde6f2] bg-[#f4f7fc] aspect-[4/3]">
              <img
                src="/assets/aistudio/5_d86fd22c.webp"
                alt="Student batch with trainer inside ANU Technologies Computer Coaching Centre in Narsipatnam"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#dde6f2] py-8">
          {highlights.map((item) => (
            <div key={item.label} className="flex flex-col">
              <span className="font-display text-[26px] font-bold tracking-tight text-[#0b1b3b] tabular-nums">
                {item.value}
              </span>
              <span className="mt-1 text-[14px] font-semibold text-[#1d4ed8]">
                {item.label}
              </span>
              <span className="mt-1 text-[13px] leading-relaxed text-slate-500">
                {item.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {pillars.map(({ title, description, Icon }) => (
            <div
              key={title}
              className="group rounded-2xl border border-[#dde6f2] bg-[#f8fafd] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#93c5fd] hover:bg-white hover:shadow-[0_18px_40px_-24px_rgba(11,27,59,0.22)]"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8effa] text-[#1d4ed8] transition-colors group-hover:bg-[#1d4ed8] group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-[19px] font-semibold text-[#0b1b3b]">
                {title}
              </h3>
              <p className="mt-2.5 text-[15px] leading-[1.7] text-slate-600">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
