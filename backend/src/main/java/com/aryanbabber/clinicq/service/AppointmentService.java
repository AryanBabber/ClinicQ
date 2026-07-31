package com.aryanbabber.clinicq.service;

import com.aryanbabber.clinicq.exception.InvalidAppointmentException;
import com.aryanbabber.clinicq.exception.ResourceNotFoundException;
import com.aryanbabber.clinicq.model.Appointment;
import com.aryanbabber.clinicq.model.DoctorProfile;
import com.aryanbabber.clinicq.model.User;
import com.aryanbabber.clinicq.repository.AppointmentRepository;
import com.aryanbabber.clinicq.repository.DoctorProfileRepository;
import com.aryanbabber.clinicq.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorProfileRepository doctorProfileRepository;
    private final UserRepository userRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              DoctorProfileRepository doctorProfileRepository,
                              UserRepository userRepository) {
        this.appointmentRepository = appointmentRepository;
        this.doctorProfileRepository = doctorProfileRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Appointment bookAppointment(Long patientId, Long doctorId,
                                       LocalDate date, LocalTime startTime,
                                       LocalTime endTime, String notes) {

        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        DoctorProfile doctor = doctorProfileRepository.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        if (!endTime.isAfter(startTime)) {
            throw new InvalidAppointmentException("End time must be after start time");
        }

        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
                doctorId, date, startTime, endTime);

        if (!conflicts.isEmpty()) {
            throw new InvalidAppointmentException("This time slot is no longer available");
        }

        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setAppointmentDate(date);
        appointment.setStartTime(startTime);
        appointment.setEndTime(endTime);
        appointment.setStatus(Appointment.Status.SCHEDULED);
        appointment.setNotes(notes);

        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment cancelAppointment(Long appointmentId, Long requestingUserId, User.Role requestingRole) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        boolean isPatient = appointment.getPatient().getId().equals(requestingUserId);
        boolean isDoctor = appointment.getDoctor().getUser().getId().equals(requestingUserId);
        boolean isAdmin = requestingRole == User.Role.ADMIN;

        if (!isPatient && !isDoctor && !isAdmin) {
            throw new InvalidAppointmentException("You are not authorized to cancel this appointment");
        }

        if (appointment.getStatus() != Appointment.Status.SCHEDULED) {
            throw new InvalidAppointmentException("Only scheduled appointments can be cancelled");
        }

        appointment.setStatus(Appointment.Status.CANCELLED);
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment completeAppointment(Long appointmentId, Long requestingUserId, User.Role requestingRole) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        boolean isDoctor = appointment.getDoctor().getUser().getId().equals(requestingUserId);
        boolean isAdmin = requestingRole == User.Role.ADMIN;

        if (!isDoctor && !isAdmin) {
            throw new InvalidAppointmentException("You are not authorized to complete this appointment");
        }

        if (appointment.getStatus() != Appointment.Status.SCHEDULED) {
            throw new InvalidAppointmentException("Only scheduled appointments can be marked complete");
        }

        appointment.setStatus(Appointment.Status.COMPLETED);
        return appointmentRepository.save(appointment);
    }

    public List<Appointment> getAppointmentsForPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId);
    }

    public List<Appointment> getAppointmentsForDoctor(Long doctorId, LocalDate date) {
        return appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, date);
    }

    public boolean isDoctorOwner(Long doctorProfileId, Long userId) {
        return doctorProfileRepository.findById(doctorProfileId)
                .map(doctor -> doctor.getUser().getId().equals(userId))
                .orElse(false);
    }
}