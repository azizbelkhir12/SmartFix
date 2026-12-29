package com.smartfix.dto;

import com.smartfix.enums.TicketHistoryEventType;

import java.time.LocalDateTime;

public record DashboardActivityEventResponse(
        String eventId,
        Long ticketId,
        String ticketTitle,
        TicketHistoryEventType eventType,
        String title,
        String description,
        LocalDateTime timestamp
) {
}
