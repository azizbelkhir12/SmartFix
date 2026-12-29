package com.smartfix.dto;

import java.time.LocalDateTime;

public record InterventionResponse(
        Long id,
        String description,
        TechnicianResponse technician,
        LocalDateTime interventionDate
) {
}
