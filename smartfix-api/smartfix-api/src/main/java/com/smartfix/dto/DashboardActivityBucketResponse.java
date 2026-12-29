package com.smartfix.dto;

public record DashboardActivityBucketResponse(
        int week,
        int startDay,
        int endDay,
        long created,
        long resolved
) {
}
