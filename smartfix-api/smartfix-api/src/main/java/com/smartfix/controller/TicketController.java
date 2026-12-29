package com.smartfix.controller;

import com.smartfix.dto.CreateTicketRequest;
import com.smartfix.dto.DashboardResponse;
import com.smartfix.dto.TicketDetailsResponse;
import com.smartfix.dto.TicketHistoryEventResponse;
import com.smartfix.dto.TicketResponse;
import com.smartfix.service.TicketService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping
    public ResponseEntity<TicketResponse> createTicket(
            @Valid @RequestBody CreateTicketRequest request,
            Authentication authentication
    ) {

        TicketResponse response = ticketService.createTicket(
                request,
                authentication.getName()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<List<TicketResponse>> getMyTickets(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                ticketService.getMyTickets(authentication.getName())
        );
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                ticketService.getDashboard(authentication.getName())
        );
    }

    @GetMapping("/history")
    public ResponseEntity<List<TicketHistoryEventResponse>> getTicketHistory(
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                ticketService.getTicketHistory(authentication.getName())
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketDetailsResponse> getTicketDetails(
            @PathVariable Long id,
            Authentication authentication
    ) {

        return ResponseEntity.ok(
                ticketService.getTicketDetails(
                        id,
                        authentication.getName()
                )
        );
    }
}
