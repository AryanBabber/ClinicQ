import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar/Navbar";

import LoginPage from "./pages/LoginPage/LoginPage";
import RegisterPage from "./pages/RegisterPage/RegisterPage";
import DoctorsPage from "./pages/DoctorsPage/DoctorsPage";
import DoctorBookingPage from "./pages/DoctorBookingPage/DoctorBookingPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage/MyAppointmentsPage";
import DoctorSchedulePage from "./pages/DoctorSchedulePage/DoctorSchedulePage";
import AdminCreateStaffPage from "./pages/AdminCreateStaffPage/AdminCreateStaffPage";
import DoctorAvailabilityPage from "./pages/DoctorAvailabilityPage/DoctorAvailabilityPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/doctors"
            element={
              <ProtectedRoute>
                <DoctorsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/doctors/:id/book"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                <DoctorBookingPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/appointments/me"
            element={
              <ProtectedRoute allowedRoles={["PATIENT"]}>
                <MyAppointmentsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/schedule"
            element={
              <ProtectedRoute allowedRoles={["DOCTOR"]}>
                <DoctorSchedulePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/create-staff"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminCreateStaffPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/schedule/availability"
            element={
              <ProtectedRoute allowedRoles={["DOCTOR"]}>
                <DoctorAvailabilityPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/doctors" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
