const rawApiUrl =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api/v1";

export const API_URL = rawApiUrl.replace(/\/+$/, "");
