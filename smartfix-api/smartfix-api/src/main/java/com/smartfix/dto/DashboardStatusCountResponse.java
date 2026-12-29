package com.smartfix.dto;

import com.smartfix.enums.TicketStatus;

public record DashboardStatusCountResponse(
        TicketStatus status,
        long count
) {
}
