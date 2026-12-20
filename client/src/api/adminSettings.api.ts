import axios from 'axios';
import { API_URL as BASE_API_URL } from '../config';

const API_URL = `${BASE_API_URL}/admin/settings`;

export const AdminSettingsAPI = {
  getSettings: async () => {
    const response = await axios.get(API_URL, { withCredentials: true });
    return response.data;
  },

  updateSettings: async (data: any) => {
    const response = await axios.put(API_URL, data, { withCredentials: true });
    return response.data;
  },

  testSmtp: async (data: any) => {
    const response = await axios.post(`${API_URL}/test-smtp`, data, { withCredentials: true });
    return response.data;
  },

  testCloudinary: async (data: any) => {
    const response = await axios.post(`${API_URL}/test-cloudinary`, data, { withCredentials: true });
    return response.data;
  }
};
