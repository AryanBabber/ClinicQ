import { useState, useEffect } from "react";
import { getAllDoctors } from "../../api/doctorsApi";
import DoctorCard from "../../components/DoctorCard/DoctorCard";
import styles from "./DoctorsPage.module.css";

function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDoctors() {
      setIsLoading(true);
      setError("");
      try {
        const response = await getAllDoctors();
        setDoctors(response.data);
      } catch (err) {
        setError("Failed to load doctors.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchDoctors();
  }, []);

  if (isLoading)
    return <div className={styles.container}>Loading doctors...</div>;
  if (error) return <div className={styles.container}>{error}</div>;

  return (
    <div className={styles.container}>
      <h1>Our Doctors</h1>

      {doctors.length === 0 ? (
        <p>No doctors available yet.</p>
      ) : (
        <div className={styles.grid}>
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorsPage;
