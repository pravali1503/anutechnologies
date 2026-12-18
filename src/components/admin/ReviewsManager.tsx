import { useState } from 'react';
import { Check, Loader2, Star, Trash2, X } from 'lucide-react';
import { getFriendlyErrorMessage } from '../../lib/firebase';
import {
  CmsReview,
  deleteReview,
  formatTimestamp,
  updateReviewStatus,
} from '../../services/cmsService';

interface ReviewsManagerProps {
  reviews: CmsReview[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

type ReviewTab = 'pending' | 'approved' | 'rejected' | 'all';

export default function ReviewsManager({
  reviews,
  loading,
  onRefresh,
  onNotify,
}: ReviewsManagerProps) {
  const [tab, setTab] = useState<ReviewTab>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered =
    tab === 'all' ? reviews : reviews.filter((r) => r.status === tab);

  const counts = {
    pending: reviews.filter((r) => r.status === 'pending').length,
    approved: reviews.filter((r) => r.status === 'approved').length,
    rejected: reviews.filter((r) => r.status === 'rejected').length,
    all: reviews.length,
  };

  const handleStatus = async (
    review: CmsReview,
    status: 'approved' | 'rejected'
  ) => {
    setBusyId(review.id);
    try {
      await updateReviewStatus(review.id, status);
      await onRefresh();
      onNotify(
        'success',
        `Review from "${review.studentName}" marked as ${status}.`
      );
    } catch (error) {
      onNotify('error', getFriendlyErrorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (review: CmsReview) => {
    if (!window.confirm(`Delete review by "${review.studentName}"?`)) return;
    setBusyId(review.id);
    try {
      await deleteReview(review.id);
      await onRefresh();
      onNotify('success', 'Review deleted.');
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
            Student Reviews Moderation
          </h2>
          <p className="mt-1 text-[13px] text-slate-600">
            Visitor reviews start as Pending. Only Approved reviews are displayed
            on the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#dde6f2] bg-[#f8fafd] p-1">
          {(['pending', 'approved', 'rejected', 'all'] as ReviewTab[]).map(
            (item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold capitalize transition-colors cursor-pointer whitespace-nowrap ${
                  tab === item
                    ? 'bg-[#0b1b3b] text-white'
                    : 'text-slate-600 hover:text-[#0b1b3b]'
                }`}
              >
                {item} ({counts[item]})
              </button>
            )
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-[#dde6f2] bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#1d4ed8]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#c7d7ee] bg-white px-6 py-12 text-center">
          <p className="font-display text-[17px] font-semibold text-[#0b1b3b]">
            No {tab === 'all' ? '' : tab} reviews found
          </p>
          <p className="mt-1 text-[14px] text-slate-500">
            New reviews submitted on the public website will appear here for
            approval.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((review) => (
            <div
              key={review.id}
              className="flex flex-col rounded-2xl border border-[#dde6f2] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-[16px] font-semibold text-[#0b1b3b]">
                    {review.studentName}
                  </h4>
                  <p className="text-[12px] text-slate-500">
                    {review.course} · {formatTimestamp(review.createdAt)}
                  </p>
                </div>
                <span
                  className={`text-[12px] font-semibold capitalize ${
                    review.status === 'approved'
                      ? 'text-emerald-700'
                      : review.status === 'rejected'
                        ? 'text-red-700'
                        : 'text-amber-700'
                  }`}
                >
                  {review.status}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= review.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>

              <p className="mt-3 flex-1 text-[14px] leading-relaxed text-slate-700">
                &ldquo;{review.description}&rdquo;
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ecf1f8] pt-3.5">
                <div className="flex items-center gap-2">
                  {review.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busyId === review.id}
                      onClick={() => handleStatus(review, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#15803d] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#166534] disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {review.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busyId === review.id}
                      onClick={() => handleStatus(review, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-[12px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busyId === review.id}
                  onClick={() => handleDelete(review)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-[12px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
