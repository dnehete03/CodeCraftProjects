import apiClient from '../api/client';
import StorageService from '../storage/storage.service';
import type {
  LoginResponse,
  RegisterPayload,
  VerifyEmailPayload,
  SendOtpPayload,
  ResetPasswordPayload,
  User,
} from '../../types/auth.types';

export const AuthService = {
  login: async (credentials: { email: string; password?: string }): Promise<LoginResponse> => {
    const res = await apiClient.post('/auth/login', credentials);
    const data = res.data;
    const token = data.accessToken || data.token;
    if (token) {
      await StorageService.setToken(token);
    }
    if (data.user) {
      await StorageService.setUser(data.user);
    }
    return { ...data, token };
  },

  register: async (payload: RegisterPayload): Promise<LoginResponse> => {
    const res = await apiClient.post('/auth/register', payload);
    const data = res.data;
    const token = data.accessToken || data.token;
    if (token) {
      await StorageService.setToken(token);
    }
    if (data.user) {
      await StorageService.setUser(data.user);
    }
    return { ...data, token };
  },

  verifyEmail: async (payload: VerifyEmailPayload): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.post('/auth/verify-email', payload);
    return res.data;
  },

  sendOtp: async (payload: SendOtpPayload): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.post('/auth/send-otp', payload);
    return res.data;
  },

  getMe: async (): Promise<{ success: boolean; user: User }> => {
    const res = await apiClient.get('/auth/me');
    if (res.data?.user) {
      await StorageService.setUser(res.data.user);
    }
    return res.data;
  },

  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore network errors during logout
    } finally {
      await StorageService.clearAll();
    }
  },

  forgotPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.post('/auth/forgot-password', { email });
    return res.data;
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.post('/auth/reset-password', payload);
    return res.data;
  },
};

export default AuthService;
