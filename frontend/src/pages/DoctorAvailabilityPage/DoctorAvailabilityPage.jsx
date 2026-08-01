import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllDoctors,
  getWorkingHours,
  setAvailability,
  deleteWorkingHours,
} from "../../api/doctorsApi";
import styles from "./DoctorAvailabilityPage.module.css";

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

function DoctorAvailabilityPage() {
  const { user } = useAuth();
  const [doctorProfileId, setDoctorProfileId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [dayOfWeek, setDayOfWeek] = useState("MONDAY");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function findOwnProfile() {
      const response = await getAllDoctors();
      const own = response.data.find((d) => d.email === user.email);
      if (own) setDoctorProfileId(own.id);
    }
    findOwnProfile();
  }, [user]);

  const fetchSlots = useCallback(async () => {
    if (!doctorProfileId) return;
    const response = await getWorkingHours(doctorProfileId);
    setSlots(response.data);
  }, [doctorProfileId]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  async function handleAdd(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await setAvailability(doctorProfileId, {
        dayOfWeek,
        startTime: `${startTime}:00`,
        endTime: `${endTime}:00`,
      });
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add availability.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(slotId) {
    try {
      await deleteWorkingHours(doctorProfileId, slotId);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove slot.");
    }
  }

  return (
    <div className={styles.container}>
      <h1>My Availability</h1>

      <form onSubmit={handleAdd} className={styles.form}>
        {error && <p className={styles.error}>{error}</p>}

        <label className={styles.label}>
          Day
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            className={styles.input}
          >
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.label}>
          Start Time
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className={styles.input}
          />
        </label>

        <label className={styles.label}>
          End Time
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className={styles.input}
          />
        </label>

        <button type="submit" disabled={isSubmitting} className={styles.button}>
          {isSubmitting ? "Adding..." : "Add Working Hours"}
        </button>
      </form>

      <h2 className={styles.subheading}>Current Working Hours</h2>
      {slots.length === 0 ? (
        <p>No working hours set yet.</p>
      ) : (
        <div className={styles.slotList}>
          {slots.map((slot) => (
            <div key={slot.id} className={styles.slotRow}>
              <span>
                {slot.dayOfWeek} · {slot.startTime.slice(0, 5)} -{" "}
                {slot.endTime.slice(0, 5)}
              </span>
              <button
                onClick={() => handleDelete(slot.id)}
                className={styles.removeButton}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorAvailabilityPage;
