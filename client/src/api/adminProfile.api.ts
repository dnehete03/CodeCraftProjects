import axios from 'axios';
import { API_URL as BASE_API_URL } from '../config';

const API_URL = `${BASE_API_URL}/admin/profile`;

export const AdminProfileAPI = {
  getProfile: async () => {
    const response = await axios.get(API_URL, { withCredentials: true });
    return response.data;
  },

  updateProfile: async (data: any) => {
    const response = await axios.put(API_URL, data, { withCredentials: true });
    return response.data;
  },

  uploadAvatar: async (formData: FormData) => {
    const response = await axios.post(`${API_URL}/avatar`, formData, { 
      withCredentials: true,
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Note: the backend route was created as PUT /change-password in the profile routes, wait, I didn't add it to admin profile routes in backend! I will add it now.
  changePassword: async (data: any) => {
    const response = await axios.put(`${API_URL}/change-password`, data, { withCredentials: true });
    return response.data;
  }
};
