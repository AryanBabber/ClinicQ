package com.aryanbabber.clinicq.controller;

import com.aryanbabber.clinicq.dto.AppointmentResponse;
import com.aryanbabber.clinicq.dto.BookAppointmentRequest;
import com.aryanbabber.clinicq.model.Appointment;
import com.aryanbabber.clinicq.model.User;
import com.aryanbabber.clinicq.security.UserPrincipal;
import com.aryanbabber.clinicq.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    public ResponseEntity<AppointmentResponse> bookAppointment(
            @Valid @RequestBody BookAppointmentRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        Appointment appointment = appointmentService.bookAppointment(
                principal.getUser().getId(),
                request.getDoctorId(),
                request.getAppointmentDate(),
                request.getStartTime(),
                request.getEndTime(),
                request.getNotes()
        );

        return ResponseEntity.ok(toResponse(appointment));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<AppointmentResponse> cancelAppointment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {

        Appointment appointment = appointmentService.cancelAppointment(
                id, principal.getUser().getId(), principal.getUser().getRole());

        return ResponseEntity.ok(toResponse(appointment));
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<AppointmentResponse> completeAppointment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {

        Appointment appointment = appointmentService.completeAppointment(
                id, principal.getUser().getId(), principal.getUser().getRole());

        return ResponseEntity.ok(toResponse(appointment));
    }

    @GetMapping("/me")
    public ResponseEntity<List<AppointmentResponse>> myAppointments(
            @AuthenticationPrincipal UserPrincipal principal) {

        List<AppointmentResponse> appointments = appointmentService
                .getAppointmentsForPatient(principal.getUser().getId())
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<AppointmentResponse>> doctorSchedule(
            @PathVariable Long doctorId,
            @RequestParam LocalDate date,
            @AuthenticationPrincipal UserPrincipal principal) {

        boolean isAdmin = principal.getUser().getRole() == User.Role.ADMIN;
        boolean isThisDoctor = appointmentService.isDoctorOwner(doctorId, principal.getUser().getId());

        if (!isAdmin && !isThisDoctor) {
            throw new AccessDeniedException("You can only view your own schedule");
        }

        List<AppointmentResponse> appointments = appointmentService
                .getAppointmentsForDoctor(doctorId, date)
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(appointments);
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        AppointmentResponse response = new AppointmentResponse();
        response.setId(appointment.getId());
        response.setPatientName(appointment.getPatient().getName());
        response.setDoctorName(appointment.getDoctor().getUser().getName());
        response.setDoctorSpecialization(appointment.getDoctor().getSpecialization());
        response.setAppointmentDate(appointment.getAppointmentDate());
        response.setStartTime(appointment.getStartTime());
        response.setEndTime(appointment.getEndTime());
        response.setStatus(appointment.getStatus());
        response.setNotes(appointment.getNotes());
        return response;
    }
}