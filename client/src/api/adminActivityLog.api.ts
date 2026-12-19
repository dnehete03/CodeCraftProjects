import axios from 'axios';

const API_URL = '/api/v1/admin/activity-logs';

export const AdminActivityLogAPI = {
  getLogs: async (params: { page?: number; limit?: number; search?: string; status?: string; action?: string }) => {
    const response = await axios.get(API_URL, { 
      params,
      withCredentials: true 
    });
    return response.data;
  },

  clearLogs: async () => {
    const response = await axios.delete(`${API_URL}/clear`, { withCredentials: true });
    return response.data;
  }
};
