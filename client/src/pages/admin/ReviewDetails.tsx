import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Trash2,
  User,
  Folder,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AdminReviewAPI } from '../../api/adminReview.api';
import type { AdminReview } from '../../api/adminReview.api';
import ReviewStatusBadge from '../../components/admin/reviews/ReviewStatusBadge';
import ResponseModal from '../../components/admin/reviews/ResponseModal';

export const ReviewDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [review, setReview] = useState<AdminReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Response Modal State
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [responseLoading, setResponseLoading] = useState(false);

  const fetchReviewDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await AdminReviewAPI.getReviewById(id);
      if (res.success && res.data) {
        setReview(res.data);
      }
    } catch (err: any) {
      console.error('Failed to load review details:', err);
      setError(err.response?.data?.message || 'Failed to load review details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewDetails();
  }, [id]);

  const handleApprove = async () => {
    if (!review) return;
    try {
      const res = await AdminReviewAPI.approveReview(review._id);
      if (res.success) setReview(res.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to approve review');
    }
  };

  const handleReject = async () => {
    if (!review) return;
    try {
      const res = await AdminReviewAPI.rejectReview(review._id);
      if (res.success) setReview(res.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reject review');
    }
  };

  const handleConfirmResponse = async (response: string) => {
    if (!review) return;
    setResponseLoading(true);
    try {
      const res = await AdminReviewAPI.addAdminResponse(review._id, response);
      if (res.success) setReview(res.data);
      setResponseModalOpen(false);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit response');
    } finally {
      setResponseLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!review || !window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await AdminReviewAPI.deleteReview(review._id);
      navigate('/admin/reviews');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
        <p className="text-sm text-gray-500 font-medium">Loading Review Details...</p>
      </div>
    );
  }

  if (error || !review) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 text-center shadow-lg">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Review Not Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-6">
          {error || 'The requested review details could not be found.'}
        </p>
        <button
          onClick={() => navigate('/admin/reviews')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Reviews
        </button>
      </div>
    );
  }

  const student = typeof review.studentId === 'object' ? review.studentId : null;
  const project = typeof review.projectId === 'object' ? review.projectId : null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/reviews')}
            className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl transition-all"
            title="Back to Reviews"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                Review Details
              </h1>
              <ReviewStatusBadge status={review.status} />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Submitted on {new Date(review.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {review.status !== 'Approved' && (
            <button
              onClick={handleApprove}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition-all shadow-md shadow-emerald-600/20"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve
            </button>
          )}

          {review.status !== 'Rejected' && (
            <button
              onClick={handleReject}
              className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-xl transition-all shadow-md shadow-amber-600/20"
            >
              <XCircle className="w-4 h-4" />
              Reject
            </button>
          )}

          <button
            onClick={() => setResponseModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl transition-all shadow-md shadow-purple-600/20"
          >
            <MessageSquare className="w-4 h-4" />
            Add Reply
          </button>

          <button
            onClick={handleDelete}
            className="p-2 text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 hover:bg-rose-100 rounded-xl transition-all"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Review Content Card */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-6">
        {/* Rating Header */}
        <div className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-6 h-6 ${
                  i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300 dark:text-gray-600'
                }`}
              />
            ))}
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">{review.rating}.0 / 5.0</span>
        </div>

        {/* Comment Body */}
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Student Review</h4>
          <p className="text-base text-gray-800 dark:text-gray-200 leading-relaxed bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 italic">
            "{review.comment}"
          </p>
        </div>

        {/* Admin Official Response */}
        {review.adminResponse && (
          <div>
            <h4 className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" />
              Official Admin Reply
            </h4>
            <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed bg-amber-50/50 dark:bg-amber-900/10 p-4 rounded-xl border border-amber-200/50 dark:border-amber-800/50">
              {review.adminResponse}
            </p>
          </div>
        )}
      </div>

      {/* Grid: Student Info & Project Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Student Info */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
            <User className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Student Details</h3>
          </div>
          {student ? (
            <div className="flex items-center gap-4">
              <img
                src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}`}
                alt={student.fullName}
                className="w-12 h-12 rounded-full object-cover border border-gray-200 dark:border-gray-700 shadow-sm"
              />
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white">{student.fullName}</h4>
                <p className="text-xs text-gray-500">{student.email}</p>
                <p className="text-xs text-gray-400 mt-1">{student.college || 'N/A'}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Student information unavailable.</p>
          )}
        </div>

        {/* Project Info */}
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
            <Folder className="w-5 h-5 text-purple-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Reviewed Project</h3>
          </div>
          {project ? (
            <div className="flex items-center gap-4">
              {project.thumbnail ? (
                <img
                  src={project.thumbnail}
                  alt={project.title}
                  className="w-16 h-12 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center font-bold">
                  P
                </div>
              )}
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-sm">{project.title}</h4>
                <p className="text-xs text-emerald-600 font-bold mt-1">₹{project.price?.toLocaleString('en-IN') || 0}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Project information unavailable.</p>
          )}
        </div>
      </div>

      {/* Response Modal */}
      <ResponseModal
        isOpen={responseModalOpen}
        review={review}
        loading={responseLoading}
        onConfirm={handleConfirmResponse}
        onClose={() => setResponseModalOpen(false)}
      />
    </div>
  );
};

export default ReviewDetails;
