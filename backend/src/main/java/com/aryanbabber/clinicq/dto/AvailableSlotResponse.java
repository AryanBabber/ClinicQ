package com.aryanbabber.clinicq.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalTime;

@Getter
@Setter
public class AvailableSlotResponse {
    private LocalTime startTime;
    private LocalTime endTime;
}