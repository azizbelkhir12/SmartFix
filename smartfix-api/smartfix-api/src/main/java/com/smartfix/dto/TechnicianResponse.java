package com.smartfix.dto;

public record TechnicianResponse(
        Long id,
        String firstName,
        String lastName,
        String email
) {
}
