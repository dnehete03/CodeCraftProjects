/**
 * useRequireAuth — centralized guest protection hook.
 *
 * Usage:
 *   const requireAuth = useRequireAuth();
 *
 *   const handleCart = async (e) => {
 *     if (!requireAuth()) return;   // stops here if guest
 *     await addToCart(id);
 *   };
 *
 * If the user is NOT authenticated:
 *   - Shows a toast: "Please login as a Student to continue."
 *   - Navigates to /student/login
 *   - Returns FALSE  → caller must guard with `if (!requireAuth()) return;`
 *
 * If the user IS authenticated:
 *   - Returns TRUE  → caller proceeds normally
 */

import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

export function useRequireAuth(): () => boolean {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return () => {
    if (!isAuthenticated) {
      toast.error('Please login as a Student to continue.', {
        id: 'auth-required',          // prevents duplicate toasts on rapid clicks
        duration: 3000,
      });
      navigate('/student/login', { state: { from: location } });
      return false;
    }
    return true;
  };
}
