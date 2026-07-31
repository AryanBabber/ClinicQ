import { useState } from "react";
import { createStaffUser } from "../../api/adminApi";
import styles from "./AdminCreateStaffPage.module.css";

function AdminCreateStaffPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("DOCTOR");
  const [specialization, setSpecialization] = useState("");
  const [consultationDurationMinutes, setConsultationDurationMinutes] = useState(30);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const response = await createStaffUser({
        name,
        email,
        password,
        role,
        specialization: role === "DOCTOR" ? specialization : undefined,
        consultationDurationMinutes:
          role === "DOCTOR" ? Number(consultationDurationMinutes) : undefined,
      });
      setSuccess(response.data);
      setName("");
      setEmail("");
      setPassword("");
      setSpecialization("");
      setConsultationDurationMinutes(30);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create staff account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <h1 className={styles.title}>Add Staff Account</h1>

        {error && <p className={styles.error}>{error}</p>}
        {success && <p className={styles.success}>{success}</p>}

        <label className={styles.label}>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)} className={styles.input}>
            <option value="DOCTOR">Doctor</option>
            <option value="ADMIN">Admin</option>
          </select>
        </label>

        <label className={styles.label}>
          Name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={styles.input}
          />
        </label>

        <label className={styles.label}>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.input}
          />
        </label>

        <label className={styles.label}>
          Temporary Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className={styles.input}
          />
        </label>

        {role === "DOCTOR" && (
          <>
            <label className={styles.label}>
              Specialization
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                required
                className={styles.input}
              />
            </label>

            <label className={styles.label}>
              Consultation Duration (minutes)
              <input
                type="number"
                min={5}
                value={consultationDurationMinutes}
                onChange={(e) => setConsultationDurationMinutes(e.target.value)}
                required
                className={styles.input}
              />
            </label>
          </>
        )}

        <button type="submit" disabled={isSubmitting} className={styles.button}>
          {isSubmitting ? "Creating..." : "Create Account"}
        </button>
      </form>
    </div>
  );
}

export default AdminCreateStaffPage;