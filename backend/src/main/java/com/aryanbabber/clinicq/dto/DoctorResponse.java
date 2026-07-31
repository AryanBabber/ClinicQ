package com.aryanbabber.clinicq.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoctorResponse {
    private Long id;
    private String name;
    private String email;
    private String specialization;
    private Integer consultationDurationMinutes;
}