import axiosInstance from "./axiosInstance";

export function getAllDoctors() {
  return axiosInstance.get("/doctors");
}

export function getDoctor(id) {
  return axiosInstance.get(`/doctors/${id}`);
}

export function getAvailability(id, date) {
  return axiosInstance.get(`/doctors/${id}/availability`, {
    params: { date },
  });
}

export function setAvailability(id, { dayOfWeek, startTime, endTime }) {
  return axiosInstance.post(`/doctors/${id}/availability`, {
    dayOfWeek,
    startTime,
    endTime,
  });
}

export function getWorkingHours(id) {
  return axiosInstance.get(`/doctors/${id}/working-hours`);
}

export function deleteWorkingHours(doctorId, slotId) {
  return axiosInstance.delete(`/doctors/${doctorId}/working-hours/${slotId}`);
}
