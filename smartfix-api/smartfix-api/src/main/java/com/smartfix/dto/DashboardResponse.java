package com.smartfix.dto;

import java.util.List;

public record DashboardResponse(
        String firstName,
        long totalTickets,
        long openTickets,
        long inProgressTickets,
        long resolvedTickets,
        long closedTickets,
        int year,
        int month,
        List<DashboardStatusCountResponse> statusDistribution,
        List<DashboardActivityBucketResponse> monthlyActivity,
        List<TicketResponse> recentTickets,
        List<DashboardActivityEventResponse> recentActivity
) {
}
