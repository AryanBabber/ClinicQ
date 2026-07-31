import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let accessToken = null;
let onTokenRefreshed = null;
let onLogout = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function setAuthHandlers({ refreshHandler, logoutHandler }) {
  onTokenRefreshed = refreshHandler;
  onLogout = logoutHandler;
}

axiosInstance.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh-and-retry for 401s we haven't already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const newToken = await onTokenRefreshed?.();
        if (newToken) {
          accessToken = newToken;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        onLogout?.();
        return Promise.reject(refreshError);
      }
    }

    // Any other error status (409, 404, 400, etc.) — just pass it through
    return Promise.reject(error);
  },
);

export default axiosInstance;
