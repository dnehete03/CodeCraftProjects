import axios from 'axios';
import Config from '../../config/env';
import StorageService from '../storage/storage.service';
import NetworkService from '../network/network.service';

export const apiClient = axios.create({
  baseURL: Config.API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: Config.TIMEOUT,
});

// Request Interceptor: Attach Bearer Token if available
apiClient.interceptors.request.use(
  async (config) => {
    const token = await StorageService.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let onUnauthorizedCallback: (() => void) | null = null;

export const setUnauthorizedCallback = (cb: () => void) => {
  onUnauthorizedCallback = cb;
};

// Response Interceptor: Handle API errors & 401 Unauthorized
apiClient.interceptors.response.use(
  (response) => {
    NetworkService.reportNetworkSuccess();
    return response;
  },
  async (error) => {
    if (!error.response) {
      NetworkService.reportNetworkError();
      error.userMessage = 'Unable to connect to CodeCraft Projects. Please check your connection and try again.';
      return Promise.reject(error);
    }

    NetworkService.reportNetworkSuccess();
    const status = error.response.status;
    if (status === 401) {
      await StorageService.clearAll();
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
      error.userMessage = 'Your session has expired. Please log in again.';
    } else if (status === 429) {
      error.userMessage = 'Too many requests. Please wait a moment and try again.';
    } else {
      error.userMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'An error occurred. Please try again.';
    }

    return Promise.reject(error);
  }
);

export default apiClient;
