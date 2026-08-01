import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Navbar.module.css";

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  if (!isAuthenticated) return null;

  return (
    <nav className={styles.navbar}>
      <div className={styles.left}>
        <Link to="/doctors" className={styles.brand}>
          ClinicQ
        </Link>
        <Link to="/doctors" className={styles.link}>
          Doctors
        </Link>

        {user?.role === "PATIENT" && (
          <Link to="/appointments/me" className={styles.link}>
            My Appointments
          </Link>
        )}

        {user?.role === "DOCTOR" && (
          <>
            <Link to="/schedule" className={styles.link}>
              My Schedule
            </Link>
            <Link to="/schedule/availability" className={styles.link}>
              Set Availability
            </Link>
          </>
        )}

        {user?.role === "ADMIN" && (
          <Link to="/admin/create-staff" className={styles.link}>
            Add Staff
          </Link>
        )}
      </div>

      <div className={styles.right}>
        <span className={styles.email}>{user?.email}</span>
        <span className={styles.roleBadge}>{user?.role}</span>
        <button onClick={handleLogout} className={styles.logoutButton}>
          Log Out
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
