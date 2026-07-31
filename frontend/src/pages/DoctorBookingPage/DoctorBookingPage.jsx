import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { format } from "date-fns";
import { getDoctor, getAvailability } from "../../api/doctorsApi";
import { bookAppointment } from "../../api/appointmentsApi";
import TimeSlotPicker from "../../components/TimeSlotPicker/TimeSlotPicker";
import styles from "./DoctorBookingPage.module.css";

function DoctorBookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [notes, setNotes] = useState("");
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function fetchDoctor() {
      const response = await getDoctor(id);
      setDoctor(response.data);
    }
    fetchDoctor();
  }, [id]);

  useEffect(() => {
    async function fetchSlots() {
      setIsLoadingSlots(true);
      setSelectedSlot(null);
      setError("");
      try {
        const dateStr = format(selectedDate, "yyyy-MM-dd");
        const response = await getAvailability(id, dateStr);
        setSlots(response.data);
      } catch (err) {
        setError("Failed to load availability.");
      } finally {
        setIsLoadingSlots(false);
      }
    }
    if (selectedDate) fetchSlots();
  }, [id, selectedDate]);

  async function handleBook() {
    if (!selectedSlot) return;

    setIsBooking(true);
    setError("");
    try {
      await bookAppointment({
        doctorId: Number(id),
        appointmentDate: format(selectedDate, "yyyy-MM-dd"),
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        notes,
      });
      setSuccess(true);
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to book appointment.";
      setError(message);
    } finally {
      setIsBooking(false);
    }
  }

  if (!doctor) return <div className={styles.container}>Loading...</div>;

  if (success) {
    return (
      <div className={styles.container}>
        <div className={styles.successBox}>
          <h2>Appointment booked!</h2>
          <p>
            {doctor.name} — {format(selectedDate, "MMMM d, yyyy")} at{" "}
            {selectedSlot.startTime.slice(0, 5)}
          </p>
          <button
            onClick={() => navigate("/appointments/me")}
            className={styles.button}
          >
            View My Appointments
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>Book with {doctor.name}</h1>
      <p className={styles.specialization}>{doctor.specialization}</p>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.bookingLayout}>
        <div className={styles.calendarSection}>
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            disabled={{ before: new Date() }}
          />
        </div>

        <div className={styles.slotsSection}>
          <h3>Available slots — {format(selectedDate, "MMMM d, yyyy")}</h3>
          {isLoadingSlots ? (
            <p>Loading slots...</p>
          ) : (
            <TimeSlotPicker
              slots={slots}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
            />
          )}

          {selectedSlot && (
            <div className={styles.confirmSection}>
              <label className={styles.notesLabel}>
                Notes (optional)
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={styles.notesInput}
                  rows={3}
                />
              </label>

              <button
                onClick={handleBook}
                disabled={isBooking}
                className={styles.button}
              >
                {isBooking
                  ? "Booking..."
                  : `Confirm ${selectedSlot.startTime.slice(0, 5)} - ${selectedSlot.endTime.slice(0, 5)}`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DoctorBookingPage;
