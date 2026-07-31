import { useState, useEffect, useCallback } from "react";
import { getMyAppointments } from "../../api/appointmentsApi";
import AppointmentCard from "../../components/AppointmentCard/AppointmentCard";
import styles from "./MyAppointmentsPage.module.css";

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await getMyAppointments();
      setAppointments(response.data);
    } catch (err) {
      setError("Failed to load appointments.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  if (isLoading) return <div className={styles.container}>Loading...</div>;
  if (error) return <div className={styles.container}>{error}</div>;

  return (
    <div className={styles.container}>
      <h1>My Appointments</h1>

      {appointments.length === 0 ? (
        <p>You have no appointments yet.</p>
      ) : (
        <div className={styles.grid}>
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.id}
              appointment={appt}
              viewerRole="PATIENT"
              onUpdated={fetchAppointments}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;