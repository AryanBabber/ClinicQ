import axiosInstance from "./axiosInstance";

export function register({ name, email, password }) {
  return axiosInstance.post("/auth/register", { name, email, password });
}

export function login({ email, password }) {
  return axiosInstance.post("/auth/login", { email, password });
}

export function refresh(refreshToken) {
  return axiosInstance.post("/auth/refresh", { refreshToken });
}
