package com.smartfix.dto;

import com.smartfix.enums.TicketHistoryEventType;
import com.smartfix.enums.TicketStatus;

import java.time.LocalDateTime;

public record TicketHistoryEventResponse(
        String eventId,
        Long ticketId,
        String ticketTitle,
        TicketHistoryEventType eventType,
        String description,
        LocalDateTime timestamp,
        TicketStatus oldStatus,
        TicketStatus newStatus,
        TicketStatus ticketStatus,
        LocalDateTime ticketCreatedAt,
        String actorName
) {
}
