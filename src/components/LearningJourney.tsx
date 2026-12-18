import { LEARNING_STEPS } from '../data/siteData';
import { useScrollReveal } from '../hooks/useScrollReveal';

export default function LearningJourney() {
  const { ref, isVisible } = useScrollReveal();

  return (
    <section className="relative overflow-hidden bg-[#0b1b3b] py-20 text-white sm:py-24">
      <div
        className="pointer-events-none absolute inset-0 hero-grid-pattern opacity-40"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 top-0 h-[360px] w-[360px] rounded-full bg-[#2563eb]/20 blur-[110px]"
        aria-hidden="true"
      />

      <div
        ref={ref}
        className={`relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="max-w-2xl">
          <p className="text-[13px] font-semibold tracking-wide text-blue-300">
            How You Learn
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-white [text-wrap:balance]">
            Your Learning Journey at ANU Technologies
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-blue-100/80 sm:text-[16px]">
            A clear, structured progression designed to take you from curiosity
            to practical confidence.
          </p>
        </div>

        <div className="relative mt-14">
          <div
            className="pointer-events-none absolute left-0 right-0 top-7 hidden h-[1px] bg-gradient-to-r from-blue-400/50 via-blue-300/35 to-blue-400/10 md:block"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
            {LEARNING_STEPS.map((step, index) => (
              <div
                key={step.number}
                className="relative flex flex-col"
                style={{
                  transitionDelay: isVisible ? `${index * 110}ms` : '0ms',
                }}
              >
                <div className="relative z-10 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-300/35 bg-[#122a5a] font-display text-[19px] font-bold text-white tabular-nums shadow-[0_12px_28px_-14px_rgba(0,0,0,0.6)]">
                  {step.number}
                </div>

                <h3 className="mt-6 font-display text-[21px] font-semibold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.72] text-blue-100/80">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
