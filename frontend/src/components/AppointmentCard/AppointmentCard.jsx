import { useState } from "react";
import { cancelAppointment, completeAppointment } from "../../api/appointmentsApi";
import styles from "./AppointmentCard.module.css";

function AppointmentCard({ appointment, viewerRole, onUpdated }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleCancel() {
    setError("");
    setIsProcessing(true);
    try {
      await cancelAppointment(appointment.id);
      onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleComplete() {
    setError("");
    setIsProcessing(true);
    try {
      await completeAppointment(appointment.id);
      onUpdated();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark complete.");
    } finally {
      setIsProcessing(false);
    }
  }

  const statusStyles = {
    SCHEDULED: styles.statusScheduled,
    COMPLETED: styles.statusCompleted,
    CANCELLED: styles.statusCancelled,
    NO_SHOW: styles.statusNoShow,
  };

  const isScheduled = appointment.status === "SCHEDULED";

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          {viewerRole === "PATIENT"
            ? appointment.doctorName
            : appointment.patientName}
        </h3>
        <span
          className={`${styles.status} ${statusStyles[appointment.status]}`}
        >
          {appointment.status}
        </span>
      </div>

      {viewerRole === "PATIENT" && (
        <p className={styles.meta}>{appointment.doctorSpecialization}</p>
      )}

      <p className={styles.meta}>
        {appointment.appointmentDate} · {appointment.startTime.slice(0, 5)} -{" "}
        {appointment.endTime.slice(0, 5)}
      </p>

      {appointment.notes && <p className={styles.notes}>{appointment.notes}</p>}

      {error && <p className={styles.error}>{error}</p>}

      {isScheduled && (
        <div className={styles.actions}>
          <button
            onClick={handleCancel}
            disabled={isProcessing}
            className={styles.cancelButton}
          >
            Cancel
          </button>
          {viewerRole === "DOCTOR" && (
            <button
              onClick={handleComplete}
              disabled={isProcessing}
              className={styles.completeButton}
            >
              Mark Complete
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default AppointmentCard;
