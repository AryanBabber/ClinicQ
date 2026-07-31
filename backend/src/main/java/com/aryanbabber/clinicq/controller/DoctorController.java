package com.aryanbabber.clinicq.controller;

import com.aryanbabber.clinicq.dto.*;
import com.aryanbabber.clinicq.exception.ResourceNotFoundException;
import com.aryanbabber.clinicq.model.AvailabilitySlot;
import com.aryanbabber.clinicq.model.DoctorProfile;
import com.aryanbabber.clinicq.repository.AvailabilitySlotRepository;
import com.aryanbabber.clinicq.repository.DoctorProfileRepository;
import com.aryanbabber.clinicq.security.UserPrincipal;
import com.aryanbabber.clinicq.service.AvailabilityService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/doctors")
public class DoctorController {

    private final DoctorProfileRepository doctorProfileRepository;
    private final AvailabilitySlotRepository availabilitySlotRepository;
    private final AvailabilityService availabilityService;

    public DoctorController(DoctorProfileRepository doctorProfileRepository,
                            AvailabilitySlotRepository availabilitySlotRepository,
                            AvailabilityService availabilityService) {
        this.doctorProfileRepository = doctorProfileRepository;
        this.availabilitySlotRepository = availabilitySlotRepository;
        this.availabilityService = availabilityService;
    }

    @GetMapping
    public ResponseEntity<List<DoctorResponse>> getAllDoctors() {
        List<DoctorResponse> doctors = doctorProfileRepository.findAll().stream()
                .map(this::toDoctorResponse)
                .toList();
        return ResponseEntity.ok(doctors);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DoctorResponse> getDoctor(@PathVariable Long id) {
        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        return ResponseEntity.ok(toDoctorResponse(doctor));
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<List<AvailableSlotResponse>> getAvailability(
            @PathVariable Long id,
            @RequestParam LocalDate date) {

        List<AvailabilityService.TimeSlot> slots = availabilityService.getAvailableSlots(id, date);

        List<AvailableSlotResponse> response = slots.stream().map(slot -> {
            AvailableSlotResponse dto = new AvailableSlotResponse();
            dto.setStartTime(slot.start());
            dto.setEndTime(slot.end());
            return dto;
        }).toList();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/availability")
    public ResponseEntity<AvailabilitySlotResponse> setAvailability(
            @PathVariable Long id,
            @Valid @RequestBody AvailabilitySlotRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        DoctorProfile doctor = doctorProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        // Only the doctor themselves, or an admin, can set this doctor's availability
        boolean isSelf = doctor.getUser().getId().equals(principal.getUser().getId());
        boolean isAdmin = principal.getUser().getRole().name().equals("ADMIN");

        if (!isSelf && !isAdmin) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You can only set your own availability");
        }

        AvailabilitySlot slot = new AvailabilitySlot();
        slot.setDoctor(doctor);
        slot.setDayOfWeek(request.getDayOfWeek());
        slot.setStartTime(request.getStartTime());
        slot.setEndTime(request.getEndTime());

        AvailabilitySlot saved = availabilitySlotRepository.save(slot);

        AvailabilitySlotResponse response = new AvailabilitySlotResponse();
        response.setId(saved.getId());
        response.setDayOfWeek(saved.getDayOfWeek());
        response.setStartTime(saved.getStartTime());
        response.setEndTime(saved.getEndTime());

        return ResponseEntity.ok(response);
    }

    private DoctorResponse toDoctorResponse(DoctorProfile doctor) {
        DoctorResponse response = new DoctorResponse();
        response.setId(doctor.getId());
        response.setName(doctor.getUser().getName());
        response.setEmail(doctor.getUser().getEmail());
        response.setSpecialization(doctor.getSpecialization());
        response.setConsultationDurationMinutes(doctor.getConsultationDurationMinutes());
        return response;
    }
}