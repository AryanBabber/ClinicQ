package com.aryanbabber.clinicq.repository;

import com.aryanbabber.clinicq.model.AvailabilitySlot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.DayOfWeek;
import java.util.List;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {
    List<AvailabilitySlot> findByDoctorId(Long doctorId);
    List<AvailabilitySlot> findByDoctorIdAndDayOfWeek(Long doctorId, DayOfWeek dayOfWeek);
}