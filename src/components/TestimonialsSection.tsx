import { useState } from 'react';
import { CheckCircle2, Loader2, MessageSquarePlus, Quote, Star, X } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getFriendlyErrorMessage } from '../lib/firebase';
import { CmsCourse, CmsReview, submitPublicReview } from '../services/cmsService';

interface TestimonialsSectionProps {
  reviews: CmsReview[];
  courses: CmsCourse[];
}

export default function TestimonialsSection({
  reviews,
  courses,
}: TestimonialsSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const [modalOpen, setModalOpen] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [course, setCourse] = useState(courses[0]?.title || 'General Training');
  const [rating, setRating] = useState(5);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOk, setSubmittedOk] = useState(false);

  const resetForm = () => {
    setStudentName('');
    setCourse(courses[0]?.title || 'General Training');
    setRating(5);
    setDescription('');
    setErrorMsg('');
    setSubmittedOk(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (studentName.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Please share a brief review (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicReview({
        studentName: studentName.trim(),
        course: course.trim() || 'Computer Training',
        rating,
        description: description.trim(),
      });
      setSubmittedOk(true);
    } catch (error) {
      setErrorMsg(getFriendlyErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="bg-white py-20 sm:py-24">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold tracking-wide text-[#1d4ed8]">
              Student Voices
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1b3b] [text-wrap:balance]">
              Student Reviews
            </h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-slate-600 sm:text-[16px]">
              Genuine reviews shared by learners and approved by ANU
              Technologies before publishing.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0b1b3b] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4ed8] cursor-pointer whitespace-nowrap"
          >
            <MessageSquarePlus className="h-4 w-4" />
            Submit a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-[#c7d7ee] bg-[#f8fafd] px-6 py-12 text-center">
            <Quote className="mx-auto h-8 w-8 text-slate-300" />
            <h3 className="mt-4 font-display text-[19px] font-semibold text-[#0b1b3b]">
              Be the First to Share Your Experience
            </h3>
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-slate-600">
              No published student reviews yet. Every submitted review is
              checked by our institute before appearing publicly.
            </p>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setModalOpen(true);
              }}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#1d4ed8] bg-white px-5 py-2 text-[14px] font-semibold text-[#1d4ed8] transition-colors hover:bg-[#eff6ff] cursor-pointer"
            >
              Write a Review
            </button>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((item) => (
              <article
                key={item.id}
                className="flex h-full flex-col rounded-2xl border border-[#dde6f2] bg-[#f8fafd] p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93c5fd] hover:bg-white hover:shadow-[0_16px_34px_-22px_rgba(11,27,59,0.22)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 ${
                          star <= item.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-blue-200" />
                </div>

                <p className="mt-5 flex-1 text-[15px] leading-[1.72] text-slate-700">
                  &ldquo;{item.description}&rdquo;
                </p>

                <div className="mt-6 border-t border-[#e5ecf6] pt-4">
                  <p className="font-display text-[15px] font-semibold text-[#0b1b3b]">
                    {item.studentName}
                  </p>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    {item.course}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#061026]/70 p-4 backdrop-blur-xs"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-review-title"
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#dde6f2] bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="submit-review-title"
                  className="font-display text-[20px] font-bold text-[#0b1b3b]"
                >
                  Submit a Student Review
                </h3>
                <p className="mt-1 text-[13px] text-slate-500">
                  Reviews are sent for approval and appear publicly once
                  verified by the institute admin.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close review form"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submittedOk ? (
              <div className="mt-6 rounded-xl bg-[#f0f7ff] p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#1d4ed8]" />
                <h4 className="mt-3 font-display text-[18px] font-semibold text-[#0b1b3b]">
                  Thank You for Your Feedback!
                </h4>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
                  Your review has been submitted with <strong>Pending</strong>{' '}
                  status. It will appear on the website once approved by ANU
                  Technologies.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#1d4ed8] px-6 py-2 text-[14px] font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {errorMsg && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Student Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] text-slate-900 outline-none focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                      Course
                    </label>
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#cfdbe9] bg-white px-3.5 py-2.5 text-[14px] text-slate-900 outline-none focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.title}>
                          {c.title}
                        </option>
                      ))}
                      <option value="General Training">General Training</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                      Star Rating <span className="text-red-600">*</span>
                    </label>
                    <div className="mt-2 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-label={`Rate ${value} out of 5 stars`}
                          onClick={() => setRating(value)}
                          className="rounded p-1 transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={`h-6 w-6 ${
                              value <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#0b1b3b]">
                    Your Review <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={600}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Share your honest experience about classes, lab practice, and faculty..."
                    className="mt-1.5 w-full resize-none rounded-lg border border-[#cfdbe9] px-3.5 py-2.5 text-[14px] text-slate-900 outline-none focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15"
                  />
                  <p className="mt-1 text-right text-[11px] text-slate-400 tabular-nums">
                    {description.length}/600
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-[#cfdbe9] px-4 py-2 text-[14px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-w-[140px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#1e40af] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
