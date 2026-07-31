package com.aryanbabber.clinicq.service;

import com.aryanbabber.clinicq.exception.ResourceNotFoundException;
import com.aryanbabber.clinicq.model.Appointment;
import com.aryanbabber.clinicq.model.AvailabilitySlot;
import com.aryanbabber.clinicq.model.DoctorProfile;
import com.aryanbabber.clinicq.repository.AppointmentRepository;
import com.aryanbabber.clinicq.repository.AvailabilitySlotRepository;
import com.aryanbabber.clinicq.repository.DoctorProfileRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AvailabilityService {

    private final AvailabilitySlotRepository availabilitySlotRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorProfileRepository doctorProfileRepository;

    public AvailabilityService(AvailabilitySlotRepository availabilitySlotRepository,
                               AppointmentRepository appointmentRepository,
                               DoctorProfileRepository doctorProfileRepository) {
        this.availabilitySlotRepository = availabilitySlotRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorProfileRepository = doctorProfileRepository;
    }

    public List<TimeSlot> getAvailableSlots(Long doctorId, LocalDate date) {
        DoctorProfile doctor = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        List<AvailabilitySlot> workingHours = availabilitySlotRepository
                .findByDoctorIdAndDayOfWeek(doctorId, date.getDayOfWeek());

        if (workingHours.isEmpty()) {
            return List.of();
        }

        int slotDuration = doctor.getConsultationDurationMinutes();
        List<TimeSlot> candidateSlots = new ArrayList<>();

        for (AvailabilitySlot window : workingHours) {
            LocalTime cursor = window.getStartTime();
            while (!cursor.plusMinutes(slotDuration).isAfter(window.getEndTime())) {
                LocalTime slotEnd = cursor.plusMinutes(slotDuration);
                candidateSlots.add(new TimeSlot(cursor, slotEnd));
                cursor = slotEnd;
            }
        }

        List<Appointment> existingAppointments = appointmentRepository
                .findByDoctorIdAndAppointmentDateAndStatus(
                        doctorId, date, Appointment.Status.SCHEDULED);

        List<TimeSlot> availableSlots = new ArrayList<>();
        for (TimeSlot candidate : candidateSlots) {
            boolean hasConflict = existingAppointments.stream().anyMatch(appt ->
                    appt.getStartTime().isBefore(candidate.end()) &&
                            appt.getEndTime().isAfter(candidate.start())
            );

            if (!hasConflict) {
                availableSlots.add(candidate);
            }
        }

        return availableSlots;
    }

    public record TimeSlot(LocalTime start, LocalTime end) {}
}