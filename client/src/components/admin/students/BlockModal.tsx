import React from 'react';
import { AlertTriangle, ShieldCheck, X, Loader2 } from 'lucide-react';
import type { Student } from '../../../api/adminStudent.api';

interface BlockModalProps {
  isOpen: boolean;
  student: Student | null;
  action: 'block' | 'unblock' | 'delete' | null;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const BlockModal: React.FC<BlockModalProps> = ({
  isOpen,
  student,
  action,
  loading,
  onConfirm,
  onClose,
}) => {
  if (!isOpen || !student || !action) return null;

  const isBlock = action === 'block';
  const isDelete = action === 'delete';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 relative animate-scaleUp">
        <button
          onClick={onClose}
          disabled={loading}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isDelete
                ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400'
                : isBlock
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isDelete ? (
              <AlertTriangle className="w-6 h-6" />
            ) : isBlock ? (
              <AlertTriangle className="w-6 h-6" />
            ) : (
              <ShieldCheck className="w-6 h-6" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white capitalize">
              {action} Student Account
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {student.fullName} ({student.email})
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
          {isDelete ? (
            <>
              Are you sure you want to <span className="font-semibold text-rose-600">permanently delete</span> this student? This action cannot be undone and will erase all account metadata.
            </>
          ) : isBlock ? (
            <>
              Are you sure you want to <span className="font-semibold text-amber-600">block</span> this student? They will not be able to log in or make purchases until unblocked.
            </>
          ) : (
            <>
              Are you sure you want to <span className="font-semibold text-emerald-600">unblock</span> this student? Access will be immediately restored.
            </>
          )}
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-xl shadow-lg transition-all ${
              isDelete
                ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/30'
                : isBlock
                ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/30'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30'
            }`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span className="capitalize">{action} Student</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlockModal;
