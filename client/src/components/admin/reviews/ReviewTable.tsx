import React from 'react';
import { Eye, Star, CheckCircle2, XCircle, MessageSquare, Trash2, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { AdminReview } from '../../../api/adminReview.api';
import ReviewStatusBadge from './ReviewStatusBadge';

interface ReviewTableProps {
  reviews: AdminReview[];
  loading: boolean;
  onApprove: (review: AdminReview) => void;
  onReject: (review: AdminReview) => void;
  onOpenResponseModal: (review: AdminReview) => void;
  onDelete: (review: AdminReview) => void;
}

export const ReviewTable: React.FC<ReviewTableProps> = ({
  reviews,
  loading,
  onApprove,
  onReject,
  onOpenResponseModal,
  onDelete,
}) => {
  const navigate = useNavigate();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${
              i < rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden p-6 space-y-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 dark:bg-gray-700/50 rounded-xl w-full" />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 p-12 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-500 flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Reviews Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
          There are no reviews matching your current filters or search parameters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200/80 dark:border-gray-700/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Project Name</th>
              <th className="px-6 py-4">Rating</th>
              <th className="px-6 py-4">Comment</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Created Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
            {reviews.map((review) => {
              const studentName = typeof review.studentId === 'object' ? review.studentId.fullName : 'Student';
              const studentEmail = typeof review.studentId === 'object' ? review.studentId.email : '';
              const studentAvatar = typeof review.studentId === 'object' ? review.studentId.avatar : undefined;

              const projectTitle = typeof review.projectId === 'object' ? review.projectId.title : 'Project';

              return (
                <tr
                  key={review._id}
                  className="hover:bg-amber-50/30 dark:hover:bg-amber-900/10 transition-colors group"
                >
                  {/* Student */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={studentAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName)}`}
                        alt={studentName}
                        className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                      />
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white text-xs">{studentName}</div>
                        <div className="text-[11px] text-gray-400">{studentEmail}</div>
                      </div>
                    </div>
                  </td>

                  {/* Project Name */}
                  <td className="px-6 py-4 max-w-[200px]">
                    <div className="font-medium text-gray-800 dark:text-gray-200 truncate text-xs" title={projectTitle}>
                      {projectTitle}
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-gray-900 dark:text-white">{review.rating}.0</span>
                      {renderStars(review.rating)}
                    </div>
                  </td>

                  {/* Comment */}
                  <td className="px-6 py-4 max-w-xs">
                    <div className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2 italic">
                      "{review.comment}"
                    </div>
                    {review.adminResponse && (
                      <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
                        Admin Replied: {review.adminResponse}
                      </div>
                    )}
                  </td>

                  {/* Status Badge */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <ReviewStatusBadge status={review.status} />
                  </td>

                  {/* Created Date */}
                  <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {formatDate(review.createdAt)}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* View Details */}
                      <button
                        onClick={() => navigate(`/admin/reviews/${review._id}`)}
                        title="View Details"
                        className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Approve */}
                      {review.status !== 'Approved' && (
                        <button
                          onClick={() => onApprove(review)}
                          title="Approve Review"
                          className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-xl transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      )}

                      {/* Reject */}
                      {review.status !== 'Rejected' && (
                        <button
                          onClick={() => onReject(review)}
                          title="Reject Review"
                          className="p-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-xl transition-all"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}

                      {/* Response */}
                      <button
                        onClick={() => onOpenResponseModal(review)}
                        title="Add Admin Response"
                        className="p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-xl transition-all"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDelete(review)}
                        title="Delete Review"
                        className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReviewTable;
