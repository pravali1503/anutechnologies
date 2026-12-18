import {
  Briefcase,
  Compass,
  HeartHandshake,
  Laptop,
  TrendingUp,
  Users,
} from 'lucide-react';
import { WHY_CHOOSE_US } from '../data/siteData';
import { useScrollReveal } from '../hooks/useScrollReveal';

const FEATURE_ICONS = {
  Laptop,
  Users,
  HeartHandshake,
  TrendingUp,
  Compass,
  Briefcase,
};

export default function WhyChooseUs() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section id="why-choose-us" className="bg-white py-20 sm:py-24">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[13px] font-semibold tracking-wide text-[#1d4ed8]">
            Why Choose Us
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1b3b] [text-wrap:balance]">
            Focused on Clarity, Practice &amp; Student Growth
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-slate-600 sm:text-[16px]">
            Every class is structured to help learners build real hands-on
            familiarity rather than surface-level theory.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = FEATURE_ICONS[item.iconName];
            return (
              <div
                key={item.id}
                className="group rounded-2xl border border-[#dde6f2] bg-[#f8fafd] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#93c5fd] hover:bg-white hover:shadow-[0_20px_42px_-24px_rgba(11,27,59,0.2)]"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-[#dde6f2] text-[#1d4ed8] transition-colors duration-200 group-hover:border-[#1d4ed8] group-hover:bg-[#1d4ed8] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-[19px] font-semibold text-[#0b1b3b]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.68] text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
