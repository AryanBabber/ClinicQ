package com.aryanbabber.clinicq.repository;

import com.aryanbabber.clinicq.model.DoctorProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorProfileRepository extends JpaRepository<DoctorProfile, Long> {
    Optional<DoctorProfile> findUserById(Long userId);

    List<DoctorProfile> findBySpecialization(String specialization);
}
