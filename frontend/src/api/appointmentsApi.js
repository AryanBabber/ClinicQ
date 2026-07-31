import axiosInstance from "./axiosInstance";

export function bookAppointment({
  doctorId,
  appointmentDate,
  startTime,
  endTime,
  notes,
}) {
  return axiosInstance.post("/appointments", {
    doctorId,
    appointmentDate,
    startTime,
    endTime,
    notes,
  });
}

export function cancelAppointment(id) {
  return axiosInstance.put(`/appointments/${id}/cancel`);
}

export function completeAppointment(id) {
  return axiosInstance.put(`/appointments/${id}/complete`);
}

export function getMyAppointments() {
  return axiosInstance.get("/appointments/me");
}

export function getDoctorSchedule(doctorId, date) {
  return axiosInstance.get(`/appointments/doctor/${doctorId}`, {
    params: { date },
  });
}
