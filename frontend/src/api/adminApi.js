import axiosInstance from "./axiosInstance";

export function createStaffUser({
  name,
  email,
  password,
  role,
  specialization,
  consultationDurationMinutes,
}) {
  return axiosInstance.post("/admin/users", {
    name,
    email,
    password,
    role,
    specialization,
    consultationDurationMinutes,
  });
}
