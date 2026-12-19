import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function Unauthorized403() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-24 h-24 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert className="w-12 h-12 text-rose-500" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">403 Forbidden</h1>
        <p className="text-gray-600 dark:text-gray-400">
          You do not have the required permissions to access this page. This area is strictly reserved for administrators.
        </p>
        <div className="pt-4 flex flex-col gap-3">
          <Link
            to="/admin/login"
            className="w-full py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold rounded-xl hover:scale-[1.02] transition-transform"
          >
            Go to Admin Login
          </Link>
          <Link
            to="/"
            className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
