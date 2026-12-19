import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedLayout() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    const fullPath = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/student/login?redirect=${encodeURIComponent(fullPath)}`}
        state={{ from: location }}
        replace
      />
    );
  }

  // Basic role check - ensure users stay in their lanes
  const path = location.pathname;
  if (path.startsWith('/student') && user.role !== 'Student') {
    return <Navigate to="/" replace />;
  }
  if (path.startsWith('/admin') && user.role !== 'Admin' && user.role !== 'Super Admin') {
    return <Navigate to="/" replace />;
  }
  if (path.startsWith('/super-admin') && user.role !== 'Super Admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

