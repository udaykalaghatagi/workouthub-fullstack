import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "");

if (!API_BASE_URL) {
  throw new Error("VITE_API_URL must be configured for production.");
}

// Reusable Axios instance configured with the backend API URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token from session/local token storage when authenticated
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("workoutHubToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
