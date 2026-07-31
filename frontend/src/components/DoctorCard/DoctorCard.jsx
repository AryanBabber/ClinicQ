import { Link } from "react-router-dom";
import styles from "./DoctorCard.module.css";

function DoctorCard({ doctor }) {
  return (
    <div className={styles.card}>
      <h3 className={styles.name}>{doctor.name}</h3>
      <p className={styles.specialization}>{doctor.specialization}</p>
      <p className={styles.duration}>
        {doctor.consultationDurationMinutes} min consultations
      </p>

      <Link to={`/doctors/${doctor.id}/book`} className={styles.button}>
        Book Appointment
      </Link>
    </div>
  );
}

export default DoctorCard;
