import authApi from './auth.api';

export interface StudentProfile {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  accountStatus: string;
  college?: string;
  course?: string;
  branch?: string;
  semester?: string;
  university?: string;
  year?: string;
  address?: string;
  profileImage?: string;
  avatar?: string;
  emailVerified: boolean;
  bio?: string;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  skills?: string[];
  notificationSettings?: {
    emailNotifications?: boolean;
    projectAlerts?: boolean;
    orderUpdates?: boolean;
    offers?: boolean;
    newsletter?: boolean;
  };
  privacySettings?: {
    showProfile?: boolean;
    hideEmail?: boolean;
    hideCollege?: boolean;
    publicPortfolio?: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  college?: string;
  course?: string;
  branch?: string;
  semester?: string;
  university?: string;
  year?: string;
  address?: string;
  profileImage?: string;
  bio?: string;
  github?: string;
  linkedin?: string;
  portfolio?: string;
  skills?: string[];
}

export interface UpdateSettingsPayload {
  notificationSettings?: StudentProfile['notificationSettings'];
  privacySettings?: StudentProfile['privacySettings'];
}

export const StudentProfileAPI = {
  getProfile: () =>
    authApi.get<{ success: boolean; data: StudentProfile }>('/student/profile').then((res) => res.data),

  updateProfile: (data: UpdateProfilePayload) =>
    authApi.put<{ success: boolean; data: StudentProfile }>('/student/profile', data).then((res) => res.data),

  changePassword: (data: ChangePasswordPayload) =>
    authApi.put<{ success: boolean }>('/student/change-password', data).then((res) => res.data),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return authApi
      .post<{ success: boolean; avatar: string }>('/student/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((res) => res.data);
  },

  deleteAvatar: () =>
    authApi.delete<{ success: boolean; message: string }>('/student/avatar').then((res) => res.data),

  uploadProfilePhoto: (file: File) => {
    const formData = new FormData();
    formData.append('profileImage', file);
    formData.append('profilePhoto', file);
    return authApi
      .put<{ success: boolean; profileImage: string; avatar?: string; data?: StudentProfile }>('/student/profile/photo', formData)
      .then((res) => res.data);
  },

  deleteProfilePhoto: () =>
    authApi.delete<{ success: boolean; message: string }>('/student/profile/photo').then((res) => res.data),

  updateSettings: (data: UpdateSettingsPayload) =>
    authApi.put<{ success: boolean; data: StudentProfile }>('/student/settings', data).then((res) => res.data),
};
