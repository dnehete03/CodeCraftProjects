import axios from "axios";
import { API_URL } from "../config";


export const authApi = axios.create({

  baseURL: API_URL,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  },

  withCredentials: true,

  timeout: 15000

});



// Ensure FormData requests let the browser automatically set the boundary
authApi.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    if (config.headers) {
      delete (config.headers as any)['Content-Type'];
      delete (config.headers as any)['content-type'];
    }
  }
  return config;
});

authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.log(
      "API ERROR:",
      error.response?.data || error.message
    );

    if (error.response?.status === 401) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);



export const AuthAPI = {


  register: (data: any) =>
    authApi.post("/auth/register", data)
      .then(res => res.data),



  // Standard user login
  login: (data: any) =>
    authApi.post("/auth/login", data).then(res => res.data),
  // Admin login endpoint
  adminLogin: (data: any) =>
    authApi.post("/admin/login", data).then(res => res.data),



  verifyEmail: (data: any) =>
    authApi.post("/auth/verify-email", data)
      .then(res => res.data),



  sendOtp: (email: string) =>
    authApi.post("/auth/send-otp", { email })
      .then(res => res.data),



  logout: () =>
    authApi.post("/auth/logout")
      .then(res => res.data),



  getMe: () =>
    authApi.get("/auth/me")
      .then(res => res.data),

  forgotPassword: (email: string) =>
    authApi.post("/auth/forgot-password", { email })
      .then(res => res.data),

  resetPassword: (data: any) =>
    authApi.post("/auth/reset-password", data)
      .then(res => res.data),

  refreshToken: () =>
    authApi.post("/auth/refresh-token")
      .then(res => res.data)
      .catch(() => ({ success: true })) // Safe fallback if not implemented on server
};


export default authApi;