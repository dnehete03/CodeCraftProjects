export type UserRole =
  | 'Student'
  | 'Admin'
  | 'Super Admin'
  | 'Manager'
  | 'Editor'
  | 'Support';

export interface User {
  id?: string;
  _id?: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  phoneNumber?: string;
  college?: string;
  avatar?: string;
  emailVerified?: boolean;
  isEmailVerified?: boolean;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  role: UserRole | null;
  sessionError?: string | null;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  user: User;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  college?: string;
  role?: string;
}

export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export interface SendOtpPayload {
  email: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

