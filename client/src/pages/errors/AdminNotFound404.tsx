import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export default function AdminNotFound404() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <FileQuestion className="w-12 h-12 text-gray-500" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">404 Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400">
          The admin page you are looking for does not exist or has been moved.
        </p>
        <div className="pt-4">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
