import { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { getFriendlyErrorMessage } from '../../lib/firebase';
import {
  CmsEnquiry,
  deleteEnquiry,
  formatTimestamp,
  updateEnquiryStatus,
} from '../../services/cmsService';

interface EnquiriesManagerProps {
  enquiries: CmsEnquiry[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export default function EnquiriesManager({
  enquiries,
  loading,
  onRefresh,
  onNotify,
}: EnquiriesManagerProps) {
  const [filter, setFilter] = useState<'all' | 'new' | 'contacted'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered =
    filter === 'all' ? enquiries : enquiries.filter((e) => e.status === filter);

  const counts = {
    all: enquiries.length,
    new: enquiries.filter((e) => e.status === 'new').length,
    contacted: enquiries.filter((e) => e.status === 'contacted').length,
  };

  const handleStatusToggle = async (enquiry: CmsEnquiry) => {
    const nextStatus = enquiry.status === 'contacted' ? 'new' : 'contacted';
    setBusyId(enquiry.id);
    try {
      await updateEnquiryStatus(enquiry.id, nextStatus);
      await onRefresh();
      onNotify(
        'success',
        `Marked "${enquiry.fullName}" as ${nextStatus === 'contacted' ? 'contacted' : 'new'}.`
      );
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (enquiry: CmsEnquiry) => {
    if (!window.confirm(`Delete enquiry from "${enquiry.fullName}"?`)) return;
    setBusyId(enquiry.id);
    try {
      await deleteEnquiry(enquiry.id);
      await onRefresh();
      onNotify('success', 'Enquiry deleted.');
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#dde6f2] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[20px] font-bold text-[#0b1b3b]">
            Student Enquiries
          </h2>
          <p className="mt-1 text-[13px] text-slate-600">
            Private admissions enquiries saved from your website contact form.
            Only authorized admins can view this list.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#dde6f2] bg-[#f8fafd] p-1">
          {(['all', 'new', 'contacted'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                filter === item
                  ? 'bg-[#0b1b3b] text-white'
                  : 'text-slate-600 hover:text-[#0b1b3b]'
              }`}
            >
              {item} ({counts[item]})
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#dde6f2] bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#1d4ed8]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c7d7ee] bg-white px-6 py-12 text-center">
          <p className="font-display text-[17px] font-semibold text-[#0b1b3b]">
            No enquiries yet
          </p>
          <p className="mt-1 text-[14px] text-slate-500">
            Submissions from the website contact form will appear here securely.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((enquiry) => {
            const cleanPhone = enquiry.phone.replace(/\D/g, '');
            const waHref = `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${encodeURIComponent(
              `Hello ${enquiry.fullName}, thank you for enquiring about ${enquiry.course} at ANU Technologies.`
            )}`;

            return (
              <div
                key={enquiry.id}
                className="rounded-2xl border border-[#dde6f2] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-[17px] font-semibold text-[#0b1b3b]">
                        {enquiry.fullName}
                      </h4>
                      <span
                        className={`text-[12px] font-semibold ${
                          enquiry.status === 'contacted'
                            ? 'text-emerald-700'
                            : 'text-[#1d4ed8]'
                        }`}
                      >
                        · {enquiry.status === 'contacted' ? 'Contacted' : 'New'}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-slate-500">
                      Interested in <strong className="text-slate-700">{enquiry.course}</strong>
                      <span className="mx-1.5 text-slate-300">·</span>
                      {formatTimestamp(enquiry.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === enquiry.id}
                      onClick={() => handleStatusToggle(enquiry)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                        enquiry.status === 'contacted'
                          ? 'border border-[#cfdbe9] bg-white text-slate-700 hover:bg-slate-50'
                          : 'bg-[#15803d] text-white hover:bg-[#166534]'
                      }`}
                    >
                      {enquiry.status === 'contacted' ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" />
                          Mark New
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Contacted
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === enquiry.id}
                      onClick={() => handleDelete(enquiry)}
                      aria-label={`Delete enquiry from ${enquiry.fullName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 rounded-xl bg-[#f8fafd] p-4 text-[14px] leading-relaxed text-slate-700">
                  {enquiry.message}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-[13px]">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0b1b3b] hover:text-[#1d4ed8] tabular-nums"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#1d4ed8]" />
                    {enquiry.phone}
                  </a>
                  <a
                    href={`mailto:${enquiry.email}`}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-[#1d4ed8]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#1d4ed8]" />
                    {enquiry.email}
                  </a>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#15803d] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Reply on WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
