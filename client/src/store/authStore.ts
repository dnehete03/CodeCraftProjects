import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { api } from '../services/api';
import { AuthAPI } from '../api/auth.api';
import { toast } from 'react-hot-toast';

interface User {
  _id: string;
  fullName: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  role: string | null;
  loading: boolean;
  login: (data: { email: string; password: string; remember?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  devtools((set, get) => ({
    isAuthenticated: false,
    user: null,
    role: null,
    loading: false,

    // ---------------------------------------------------------------
    // Login – calls backend, sets cookies (handled server side), updates store
    // ---------------------------------------------------------------
    login: async (data) => {
      set({ loading: true });
      try {
        const res = await AuthAPI.login(data);
        // server sets HttpOnly cookies, we just store user & role locally for UI
        set({
          isAuthenticated: true,
          user: res.user,
          role: res.user.role,
        });
        toast.success('Login successful');
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Login failed');
        set({ isAuthenticated: false, user: null, role: null });
        throw err;
      } finally {
        set({ loading: false });
      }
    },

    // ---------------------------------------------------------------
    // Logout – clears server cookies, resets store
    // ---------------------------------------------------------------
    logout: async () => {
      set({ loading: true });
      try {
        await AuthAPI.logout();
        set({ isAuthenticated: false, user: null, role: null });
        toast.success('Logged out');
        // redirect to login page
        window.location.href = '/login';
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Logout failed');
      } finally {
        set({ loading: false });
      }
    },

    // ---------------------------------------------------------------
    // checkAuth – fetch current user (GET /auth/me). If succeeds, store user.
    // ---------------------------------------------------------------
    checkAuth: async () => {
      set({ loading: true });
      try {
        const { data } = await api.get('/auth/me');
        set({
          isAuthenticated: true,
          user: data.user,
          role: data.user.role,
        });
      } catch (err) {
        // If unauthorized, ensure we are logged out locally
        set({ isAuthenticated: false, user: null, role: null });
      } finally {
        set({ loading: false });
      }
    },

    // ---------------------------------------------------------------
    // refreshSession – call refresh token endpoint. On success, refreshes cookies.
    // ---------------------------------------------------------------
    refreshSession: async () => {
      try {
        await AuthAPI.refreshToken();
        // After refresh, fetch user to sync state
        await get().checkAuth();
      } catch (err) {
        // Refresh failed – force logout
        await get().logout();
      }
    },
  }))
);
