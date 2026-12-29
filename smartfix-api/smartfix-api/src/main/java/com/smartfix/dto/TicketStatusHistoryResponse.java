package com.smartfix.dto;

import com.smartfix.enums.TicketStatus;

import java.time.LocalDateTime;

public record TicketStatusHistoryResponse(
        Long id,
        TicketStatus oldStatus,
        TicketStatus newStatus,
        String changedByName,
        LocalDateTime changedAt
) {
}
