import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getFriendlyErrorMessage } from '../lib/firebase';
import {
  CmsContactSettings,
  CmsCourse,
  submitPublicEnquiry,
} from '../services/cmsService';

interface ContactSectionProps {
  courses: CmsCourse[];
  contactSettings: CmsContactSettings;
  prefilledCourse: string;
  focusTrigger: number;
}

interface FormValues {
  fullName: string;
  phone: string;
  email: string;
  course: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  course?: string;
  message?: string;
}

interface SubmittedEnquiry extends FormValues {
  referenceId: string;
}

export default function ContactSection({
  courses,
  contactSettings,
  prefilledCourse,
  focusTrigger,
}: ContactSectionProps) {
  const { ref, isVisible } = useScrollReveal();
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [values, setValues] = useState<FormValues>({
    fullName: '',
    phone: '',
    email: '',
    course: prefilledCourse || '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedEnquiry | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const phoneDigits = contactSettings.phoneDisplay.replace(/\D/g, '');
  const phoneHref = `tel:+91${phoneDigits.slice(-10)}`;
  const whatsappClean = contactSettings.whatsappNumber.replace(/\D/g, '');
  const whatsappDirectHref = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    'Hello ANU Technologies, I would like to enquire about your computer courses.'
  )}`;
  const emailHref = `mailto:${contactSettings.email}`;

  useEffect(() => {
    if (prefilledCourse) {
      setValues((prev) => ({ ...prev, course: prefilledCourse }));
      setSubmitted(null);
      setErrors((prev) => ({ ...prev, course: undefined }));
    }
  }, [prefilledCourse]);

  useEffect(() => {
    if (focusTrigger > 0) {
      const timer = setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [focusTrigger]);

  const validate = (data: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    if (data.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 13) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (
      !data.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!data.course.trim()) {
      nextErrors.course = 'Please select the course you are interested in.';
    }
    if (data.message.trim().length < 8) {
      nextErrors.message = 'Please include a short message (at least 8 characters).';
    }
    return nextErrors;
  };

  const handleChange = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const docId = await submitPublicEnquiry({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        course: values.course.trim(),
        message: values.message.trim(),
      });
      setSubmitted({
        ...values,
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        referenceId: `ANU-${docId.slice(-6).toUpperCase()}`,
      });
      setErrors({});
    } catch (error) {
      setSubmitError(getFriendlyErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppLink = (record: SubmittedEnquiry) => {
    const text = [
      `Hello ANU Technologies,`,
      `I submitted a course enquiry (${record.referenceId}).`,
      ``,
      `Name: ${record.fullName}`,
      `Phone: ${record.phone}`,
      `Email: ${record.email}`,
      `Interested Course: ${record.course}`,
      `Message: ${record.message}`,
    ].join('\n');
    return `https://wa.me/${whatsappClean}?text=${encodeURIComponent(text)}`;
  };

  const buildMailtoLink = (record: SubmittedEnquiry) => {
    const subject = `Course Enquiry (${record.course}) – ${record.fullName}`;
    const body = [
      `Reference: ${record.referenceId}`,
      `Full Name: ${record.fullName}`,
      `Phone Number: ${record.phone}`,
      `Email: ${record.email}`,
      `Interested Course: ${record.course}`,
      ``,
      `Message:`,
      record.message,
    ].join('\n');
    return `mailto:${contactSettings.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(contactSettings.address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  return (
    <section id="contact" className="bg-[#f4f7fc] py-20 sm:py-24">
      <div
        ref={ref}
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="max-w-2xl">
          <p className="text-[13px] font-semibold tracking-wide text-[#1d4ed8]">
            Contact Us
          </p>
          <h2 className="mt-2 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-[-0.02em] text-[#0b1b3b] [text-wrap:balance]">
            Start Your Learning Enquiry
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-slate-600 sm:text-[16px]">
            Have questions about batch timings, syllabus details, or admissions?
            Submit the form or reach out directly via phone, email, or WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#dde6f2] bg-white p-6 shadow-[0_18px_40px_-28px_rgba(11,27,59,0.2)] sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="flex h-full flex-col justify-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1d4ed8]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-[22px] font-bold text-[#0b1b3b]">
                  Enquiry Submitted Successfully
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                  Thank you,{' '}
                  <span className="font-semibold text-[#0b1b3b]">
                    {submitted.fullName}
                  </span>
                  . Your enquiry for{' '}
                  <span className="font-semibold text-[#0b1b3b]">
                    {submitted.course}
                  </span>{' '}
                  has been saved securely (Reference:{' '}
                  <span className="font-mono text-[13px] font-semibold text-[#1d4ed8]">
                    {submitted.referenceId}
                  </span>
                  ). You can also send a quick copy directly on WhatsApp or
                  Email below:
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl bg-[#f4f7fc] p-5 text-[14px] sm:grid-cols-2">
                  <div>
                    <dt className="text-[12px] font-medium text-slate-500">Phone</dt>
                    <dd className="mt-0.5 font-semibold text-[#0b1b3b]">
                      {submitted.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] font-medium text-slate-500">Email</dt>
                    <dd className="mt-0.5 truncate font-semibold text-[#0b1b3b]">
                      {submitted.email}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[12px] font-medium text-slate-500">Message</dt>
                    <dd className="mt-0.5 text-slate-700">{submitted.message}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppLink(submitted)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#15803d] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#166534]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Message on WhatsApp
                  </a>
                  <a
                    href={buildMailtoLink(submitted)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e40af]"
                  >
                    <Mail className="h-4 w-4" />
                    Send Copy via Email
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null);
                      setValues({
                        fullName: '',
                        phone: '',
                        email: '',
                        course: '',
                        message: '',
                      });
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#cfdbe9] bg-white px-5 py-2.5 text-[14px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    New Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {submitError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-full-name"
                      className="block text-[13px] font-semibold text-[#0b1b3b]"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="enquiry-full-name"
                      type="text"
                      maxLength={100}
                      value={values.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      aria-invalid={Boolean(errors.fullName)}
                      placeholder="Your full name"
                      className={`mt-1.5 w-full rounded-lg border px-4 py-2.5 text-[15px] text-slate-900 outline-none transition-all ${
                        errors.fullName
                          ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                          : 'border-[#cfdbe9] bg-white focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-[12px] font-medium text-red-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-[13px] font-semibold text-[#0b1b3b]"
                    >
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      maxLength={20}
                      value={values.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      placeholder="10-digit mobile number"
                      className={`mt-1.5 w-full rounded-lg border px-4 py-2.5 text-[15px] text-slate-900 outline-none transition-all tabular-nums ${
                        errors.phone
                          ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                          : 'border-[#cfdbe9] bg-white focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-[12px] font-medium text-red-600">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-[13px] font-semibold text-[#0b1b3b]"
                    >
                      Email Address <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      maxLength={120}
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      placeholder="you@example.com"
                      className={`mt-1.5 w-full rounded-lg border px-4 py-2.5 text-[15px] text-slate-900 outline-none transition-all ${
                        errors.email
                          ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                          : 'border-[#cfdbe9] bg-white focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-[12px] font-medium text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-course"
                      className="block text-[13px] font-semibold text-[#0b1b3b]"
                    >
                      Interested Course <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="enquiry-course"
                      value={values.course}
                      onChange={(e) => handleChange('course', e.target.value)}
                      aria-invalid={Boolean(errors.course)}
                      className={`mt-1.5 w-full rounded-lg border bg-white px-4 py-2.5 text-[15px] text-slate-900 outline-none transition-all ${
                        errors.course
                          ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                          : 'border-[#cfdbe9] focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15'
                      }`}
                    >
                      <option value="">Select a course...</option>
                      {courses.map((course) => (
                        <option key={course.id} value={course.title}>
                          {course.title}
                        </option>
                      ))}
                      <option value="General Course Guidance">
                        General Course Guidance
                      </option>
                    </select>
                    {errors.course && (
                      <p className="mt-1.5 text-[12px] font-medium text-red-600">
                        {errors.course}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-[13px] font-semibold text-[#0b1b3b]"
                  >
                    Message <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="enquiry-message"
                    rows={4}
                    maxLength={1000}
                    value={values.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    placeholder="Ask about batch timings, syllabus, fee details, or preferred start date..."
                    className={`mt-1.5 w-full resize-none rounded-lg border px-4 py-2.5 text-[15px] text-slate-900 outline-none transition-all ${
                      errors.message
                        ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-2 focus:ring-red-200'
                        : 'border-[#cfdbe9] bg-white focus:border-[#1d4ed8] focus:ring-2 focus:ring-[#1d4ed8]/15'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-[12px] font-medium text-red-600">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#1d4ed8] px-7 py-3 text-[15px] font-semibold text-white shadow-[0_12px_26px_-10px_rgba(29,78,216,0.55)] transition-all duration-200 hover:bg-[#1e40af] active:scale-[0.98] disabled:opacity-65 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    {submitting ? 'Submitting...' : 'Submit Enquiry'}
                  </button>
                  <p className="text-[12px] text-slate-500">
                    Saved directly to ANU Technologies admissions desk.
                  </p>
                </div>
              </form>
            )}
          </div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <div className="flex flex-1 flex-col rounded-2xl bg-[#0b1b3b] p-6 text-white sm:p-8">
              <h3 className="font-display text-[20px] font-semibold text-white">
                Contact Information
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-blue-100/80">
                Visit our institute on Main Road, Narsipatnam or contact us
                directly for admissions and batch schedules.
              </p>

              <div className="mt-7 space-y-5">
                <a
                  href={phoneHref}
                  className="group flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-blue-400/50 hover:bg-white/10"
                >
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d4ed8] text-white">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[12px] text-blue-200/80">Phone</p>
                    <p className="mt-0.5 font-display text-[16px] font-semibold text-white tabular-nums group-hover:text-blue-200">
                      {contactSettings.phoneDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={emailHref}
                  className="group flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-blue-400/50 hover:bg-white/10"
                >
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d4ed8] text-white">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] text-blue-200/80">Email</p>
                    <p className="mt-0.5 break-all text-[15px] font-semibold text-white group-hover:text-blue-200">
                      {contactSettings.email}
                    </p>
                  </div>
                </a>

                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-start gap-4">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1d4ed8] text-white">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] text-blue-200/80">Address</p>
                      <p className="mt-0.5 text-[14px] leading-relaxed text-white">
                        {contactSettings.address}
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-blue-300 hover:text-white cursor-pointer"
                      >
                        {copiedAddress ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Address Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Address
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 pt-2">
                <a
                  href={whatsappDirectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#16a34a] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#15803d] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
                <a
                  href={phoneHref}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-[#dde6f2] bg-white shadow-[0_18px_40px_-28px_rgba(11,27,59,0.2)]">
          <div className="flex flex-col gap-4 border-b border-[#dde6f2] px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-display text-[19px] font-semibold text-[#0b1b3b]">
                Find Us in Narsipatnam
              </h3>
              <p className="mt-0.5 text-[14px] text-slate-600">
                {contactSettings.address}
              </p>
              <p className="mt-1 text-[12px] text-slate-500">
                Look for the ANU Technologies signboard on the 1st floor of SKPT Complex (above Sri Vinayaka Jewellers, Main Road).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `ANU Technologies, ${contactSettings.address}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#cfdbe9] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0b1b3b] transition-colors hover:border-[#1d4ed8] hover:text-[#1d4ed8] whitespace-nowrap"
              >
                <MapPin className="h-4 w-4" />
                View Pin
              </a>
              <a
                href={contactSettings.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0b1b3b] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1d4ed8] whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" />
                Get Directions
              </a>
            </div>
          </div>
          <div className="aspect-[16/9] max-h-[440px] w-full bg-[#e8effa]">
            <iframe
              title="ANU Technologies Location on Google Maps"
              src={contactSettings.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
