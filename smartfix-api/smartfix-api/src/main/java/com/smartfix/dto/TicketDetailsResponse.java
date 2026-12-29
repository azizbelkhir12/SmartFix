package com.smartfix.dto;

import com.smartfix.enums.Priority;
import com.smartfix.enums.TicketStatus;

import java.time.LocalDateTime;
import java.util.List;

public record TicketDetailsResponse(
        Long id,
        String title,
        String description,
        CategoryResponse category,
        Priority priority,
        TicketStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        String resolution,
        LocalDateTime resolvedAt,
        TechnicianResponse assignedTechnician,
        List<InterventionResponse> interventions,
        List<TicketStatusHistoryResponse> statusHistory
) {
}
