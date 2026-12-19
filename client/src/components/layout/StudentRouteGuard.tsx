import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface StudentRouteGuardProps {
  children: React.ReactNode;
}

export default function StudentRouteGuard({ children }: StudentRouteGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#243B36]" />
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

  // If authenticated but not a Student
  if (user.role !== 'Student') {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}
