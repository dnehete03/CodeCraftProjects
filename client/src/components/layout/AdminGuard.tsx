import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';

export default function AdminGuard() {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // If a non-admin user (like a Student) tries to access admin routes, log them out immediately
    if (isAuthenticated && user && user.role !== 'Admin' && user.role !== 'Super Admin') {
      logout();
    }
  }, [isAuthenticated, user, logout]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  // After the effect runs and clears the state, or if they were never logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Final sanity check before rendering outlet
  if (user.role !== 'Admin' && user.role !== 'Super Admin') {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
