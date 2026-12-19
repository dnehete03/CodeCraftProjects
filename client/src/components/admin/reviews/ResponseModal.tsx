import React, { useState, useEffect } from 'react';
import { X, MessageSquare, Loader2 } from 'lucide-react';
import type { AdminReview } from '../../../api/adminReview.api';

interface ResponseModalProps {
  isOpen: boolean;
  review: AdminReview | null;
  loading: boolean;
  onConfirm: (response: string) => void;
  onClose: () => void;
}

export const ResponseModal: React.FC<ResponseModalProps> = ({
  isOpen,
  review,
  loading,
  onConfirm,
  onClose,
}) => {
  const [response, setResponse] = useState('');

  useEffect(() => {
    if (review) {
      setResponse(review.adminResponse || '');
    }
  }, [review]);

  if (!isOpen || !review) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!response.trim()) return;
    onConfirm(response.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 relative animate-scaleUp">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Official Admin Response</h3>
            <p className="text-xs text-gray-500">Replying to student review</p>
          </div>
        </div>

        {/* Original Comment Preview */}
        <div className="p-3.5 bg-gray-50 dark:bg-gray-900 rounded-xl mb-4 text-xs text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-800 italic">
          "{review.comment}"
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Admin Reply / Note
            </label>
            <textarea
              rows={4}
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Write your official response to this review..."
              required
              className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-gray-900 dark:text-white placeholder-gray-400"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !response.trim()}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-lg shadow-amber-600/20 transition-all disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Response
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResponseModal;
