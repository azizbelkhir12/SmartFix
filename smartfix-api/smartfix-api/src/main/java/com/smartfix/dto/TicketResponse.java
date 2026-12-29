package com.smartfix.dto;

import com.smartfix.enums.Priority;
import com.smartfix.enums.TicketStatus;

import java.time.LocalDateTime;

public record TicketResponse(
        Long id,
        String title,
        String description,
        CategoryResponse category,
        Priority priority,
        TicketStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
