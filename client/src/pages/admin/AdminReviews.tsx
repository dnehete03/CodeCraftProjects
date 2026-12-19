import React, { useState, useEffect } from 'react';
import { Star, RefreshCw, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminReviewAPI } from '../../api/adminReview.api';
import type { AdminReview } from '../../api/adminReview.api';
import ReviewFilter from '../../components/admin/reviews/ReviewFilter';
import ReviewTable from '../../components/admin/reviews/ReviewTable';
import ResponseModal from '../../components/admin/reviews/ResponseModal';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [rating, setRating] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Response Modal State
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<AdminReview | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AdminReviewAPI.getReviews({
        page,
        limit,
        search,
        status,
        rating: rating ? Number(rating) : undefined,
      });
      if (res.success) {
        setReviews(res.reviews);
        setTotal(res.total);
      }
    } catch (err: any) {
      console.error('Failed to fetch reviews:', err);
      setError(err.response?.data?.message || 'Failed to load reviews.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page, search, status, rating]);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setRating('');
    setPage(1);
  };

  const handleApprove = async (review: AdminReview) => {
    try {
      await AdminReviewAPI.approveReview(review._id);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to approve review');
    }
  };

  const handleReject = async (review: AdminReview) => {
    try {
      await AdminReviewAPI.rejectReview(review._id);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reject review');
    }
  };

  const handleConfirmResponse = async (response: string) => {
    if (!selectedReview) return;
    setActionLoading(true);
    try {
      await AdminReviewAPI.addAdminResponse(selectedReview._id, response);
      setResponseModalOpen(false);
      setSelectedReview(null);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit response');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (review: AdminReview) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await AdminReviewAPI.deleteReview(review._id);
      fetchReviews();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete review');
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
              Review Management
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Moderate student reviews, approve or reject comments, and add official admin replies.
            </p>
          </div>
        </div>

        <button
          onClick={fetchReviews}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 p-4 rounded-2xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <ReviewFilter
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        rating={rating}
        onRatingChange={(val) => {
          setRating(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      {/* Table */}
      <ReviewTable
        reviews={reviews}
        loading={loading}
        onApprove={handleApprove}
        onReject={handleReject}
        onOpenResponseModal={(rev) => {
          setSelectedReview(rev);
          setResponseModalOpen(true);
        }}
        onDelete={handleDelete}
      />

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Showing Page <span className="font-bold text-gray-900 dark:text-white">{page}</span> of{' '}
            <span className="font-bold text-gray-900 dark:text-white">{totalPages}</span> ({total} total reviews)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {[...Array(totalPages)].map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                    page === pageNum
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
                      : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Response Modal */}
      <ResponseModal
        isOpen={responseModalOpen}
        review={selectedReview}
        loading={actionLoading}
        onConfirm={handleConfirmResponse}
        onClose={() => {
          if (!actionLoading) {
            setResponseModalOpen(false);
            setSelectedReview(null);
          }
        }}
      />
    </div>
  );
};

export default AdminReviews;
