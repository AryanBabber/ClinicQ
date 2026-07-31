import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { getAllDoctors } from "../../api/doctorsApi";
import { getDoctorSchedule } from "../../api/appointmentsApi";
import AppointmentCard from "../../components/AppointmentCard/AppointmentCard";
import { format } from "date-fns";
import styles from "./DoctorSchedulePage.module.css";

function DoctorSchedulePage() {
  const { user } = useAuth();
  const [doctorProfileId, setDoctorProfileId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd"),
  );
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function findOwnProfile() {
      const response = await getAllDoctors();
      const own = response.data.find((d) => d.email === user.email);
      if (own) setDoctorProfileId(own.id);
    }
    findOwnProfile();
  }, [user]);

  const fetchSchedule = useCallback(async () => {
    if (!doctorProfileId) return;
    setIsLoading(true);
    setError("");
    try {
      const response = await getDoctorSchedule(doctorProfileId, selectedDate);
      setAppointments(response.data);
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Failed to load schedule.");
    } finally {
      setIsLoading(false);
    }
  }, [doctorProfileId, selectedDate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSchedule();
  }, [fetchSchedule]);

  return (
    <div className={styles.container}>
      <h1>My Schedule</h1>

      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        className={styles.dateInput}
      />

      {isLoading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : appointments.length === 0 ? (
        <p>No appointments on this date.</p>
      ) : (
        <div className={styles.grid}>
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.id}
              appointment={appt}
              viewerRole="DOCTOR"
              onUpdated={fetchSchedule}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorSchedulePage;
