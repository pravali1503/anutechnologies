import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calculator,
  CheckCircle2,
  Code2,
  Coffee,
  Cpu,
  FileSpreadsheet,
  GraduationCap,
  Image as ImageIcon,
  Layout,
  Terminal,
  X,
} from 'lucide-react';
import { CourseItem } from '../data/siteData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { CmsCourse } from '../services/cmsService';

interface CoursesSectionProps {
  courses: CmsCourse[];
  selectedCourseModal: CourseItem | null;
  onSelectCourse: (course: CourseItem | null) => void;
  onEnquireForCourse: (courseTitle: string) => void;
}

const COURSE_ICONS = {
  Terminal,
  Cpu,
  Coffee,
  Code2,
  FileSpreadsheet,
  Award,
  GraduationCap,
  Image: ImageIcon,
  Calculator,
  Layout,
};

const CATEGORIES = [
  'All Courses',
  'Programming',
  'Office & Diplomas',
  'Accounting & Design',
] as const;

type FilterCategory = (typeof CATEGORIES)[number];

export default function CoursesSection({
  courses,
  selectedCourseModal,
  onSelectCourse,
  onEnquireForCourse,
}: CoursesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All Courses');
  const { ref, isVisible } = useScrollReveal();

  const filteredCourses =
    activeCategory === 'All Courses'
      ? courses
      : courses.filter((course) => course.category === activeCategory);

  const activeCmsCourse = selectedCourseModal
    ? courses.find((c) => c.id === selectedCourseModal.id)
    : null;

  useEffect(() => {
    if (!selectedCourseModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectCourse(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCourseModal, onSelectCourse]);

  return (
    <section id="courses" className="bg-[#f4f7fc] py-20 sm:py-24">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold tracking-wide text-[#1d4ed8]">
              Programs Offered
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1b3b] [text-wrap:balance]">
              Practical Courses Built for Real Skills
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-slate-600 sm:text-[16px]">
              Explore practical DCA courses in Narsipatnam, PGDCA courses in
              Narsipatnam, MS Office, Tally, Photoshop, DTP, and programming
              classes at our computer training institute.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[#dde6f2] bg-white p-1.5"
            role="tablist"
            aria-label="Filter courses by category"
          >
            {CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0b1b3b] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-[#f4f7fc] hover:text-[#0b1b3b]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCourses.map((course) => {
            const Icon = COURSE_ICONS[course.iconName] || Code2;
            return (
              <article
                key={course.id}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#dde6f2] bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#93c5fd] hover:shadow-[0_20px_44px_-24px_rgba(11,27,59,0.22)]"
              >
                {course.imageUrl && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#e8effa]">
                    <img
                      src={course.imageUrl}
                      alt={`${course.title} course at ANU Technologies Narsipatnam`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  {!course.imageUrl && (
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8effa] text-[#1d4ed8] transition-colors duration-200 group-hover:bg-[#1d4ed8] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                  )}

                  <div
                    className={`${course.imageUrl ? '' : 'mt-5'} text-[12px] font-medium text-slate-500`}
                  >
                    <span>{course.category}</span>
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>{course.level}</span>
                    {course.duration && (
                      <>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span>{course.duration}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-display text-[19px] font-semibold text-[#0b1b3b]">
                    {course.title}
                  </h3>

                  <p className="mt-2.5 flex-1 text-[14px] leading-[1.68] text-slate-600">
                    {course.shortDescription}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-[#ecf1f8] pt-4">
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course)}
                      className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1d4ed8] transition-colors hover:text-[#0b1b3b] cursor-pointer"
                    >
                      Learn More
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </button>
                    <span className="text-[12px] text-slate-400">Lab Guided</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {selectedCourseModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061026]/70 p-4 backdrop-blur-xs"
          onClick={() => onSelectCourse(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#dde6f2] bg-white shadow-[0_32px_70px_-24px_rgba(6,16,38,0.55)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#dde6f2] bg-white/95 px-6 py-5 backdrop-blur-xs sm:px-8">
              <div>
                <p className="text-[12px] font-semibold text-[#1d4ed8]">
                  {selectedCourseModal.category}
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  {selectedCourseModal.level}
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  {selectedCourseModal.mode}
                  {activeCmsCourse?.duration && (
                    <>
                      <span className="mx-1.5 text-slate-300" aria-hidden="true">
                        ·
                      </span>
                      {activeCmsCourse.duration}
                    </>
                  )}
                </p>
                <h3
                  id="course-modal-title"
                  className="mt-1 font-display text-[24px] font-bold text-[#0b1b3b]"
                >
                  {selectedCourseModal.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close course details"
                onClick={() => onSelectCourse(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0b1b3b] cursor-pointer shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeCmsCourse?.imageUrl && (
              <div className="aspect-[16/7] w-full overflow-hidden bg-[#e8effa]">
                <img
                  src={activeCmsCourse.imageUrl}
                  alt={activeCmsCourse.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="space-y-6 px-6 py-6 sm:px-8">
              <div>
                <h4 className="font-display text-[15px] font-semibold text-[#0b1b3b]">
                  Course Overview
                </h4>
                <p className="mt-2 text-[15px] leading-[1.7] text-slate-600">
                  {selectedCourseModal.overview}
                </p>
              </div>

              {selectedCourseModal.topics.length > 0 && (
                <div>
                  <h4 className="font-display text-[15px] font-semibold text-[#0b1b3b]">
                    Key Topics Covered
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedCourseModal.topics.map((topic) => (
                      <li
                        key={topic}
                        className="flex items-start gap-2.5 text-[14px] leading-relaxed text-slate-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1d4ed8]" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {(selectedCourseModal.outcomes.length > 0 ||
                selectedCourseModal.idealFor) && (
                <div className="rounded-xl bg-[#f4f7fc] p-5">
                  {selectedCourseModal.outcomes.length > 0 && (
                    <>
                      <h4 className="font-display text-[14px] font-semibold text-[#0b1b3b]">
                        What You Will Build &amp; Gain
                      </h4>
                      <ul className="mt-2.5 space-y-2">
                        {selectedCourseModal.outcomes.map((outcome) => (
                          <li
                            key={outcome}
                            className="text-[14px] leading-relaxed text-slate-600"
                          >
                            • {outcome}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {selectedCourseModal.idealFor && (
                    <p
                      className={`${
                        selectedCourseModal.outcomes.length > 0
                          ? 'mt-4 border-t border-[#dde6f2] pt-3'
                          : ''
                      } text-[13px] text-slate-600`}
                    >
                      <span className="font-semibold text-[#0b1b3b]">
                        Ideal for:{' '}
                      </span>
                      {selectedCourseModal.idealFor}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#dde6f2] bg-[#f8fafd] px-6 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-8">
              <button
                type="button"
                onClick={() => onSelectCourse(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfdbe9] bg-white px-5 py-2.5 text-[14px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedCourseModal.title;
                  onSelectCourse(null);
                  onEnquireForCourse(title);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e40af] cursor-pointer"
              >
                Enquire for {selectedCourseModal.title}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
