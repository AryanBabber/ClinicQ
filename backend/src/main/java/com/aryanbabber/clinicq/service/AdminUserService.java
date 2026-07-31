package com.aryanbabber.clinicq.service;

import com.aryanbabber.clinicq.exception.InvalidAppointmentException;
import com.aryanbabber.clinicq.model.DoctorProfile;
import com.aryanbabber.clinicq.model.User;
import com.aryanbabber.clinicq.repository.DoctorProfileRepository;
import com.aryanbabber.clinicq.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminUserService(UserRepository userRepository,
                            DoctorProfileRepository doctorProfileRepository,
                            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User createStaffUser(String name, String email, String password,
                                User.Role role, String specialization,
                                Integer consultationDurationMinutes) {

        if (userRepository.existsByEmail(email)) {
            throw new InvalidAppointmentException("Email already registered");
        }

        if (role == User.Role.PATIENT) {
            throw new InvalidAppointmentException(
                    "Use /auth/register for patient accounts");
        }

        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        userRepository.save(user);

        if (role == User.Role.DOCTOR) {
            if (specialization == null || specialization.isBlank()) {
                throw new InvalidAppointmentException(
                        "Specialization is required for DOCTOR accounts");
            }

            DoctorProfile profile = new DoctorProfile();
            profile.setUser(user);
            profile.setSpecialization(specialization);
            profile.setConsultationDurationMinutes(
                    consultationDurationMinutes != null ? consultationDurationMinutes : 30);
            doctorProfileRepository.save(profile);
        }

        return user;
    }
}