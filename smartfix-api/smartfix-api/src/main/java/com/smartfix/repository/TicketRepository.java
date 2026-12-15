package com.smartfix.repository;

import com.smartfix.entity.Ticket;
import com.smartfix.entity.User;
import com.smartfix.enums.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findByCreatedBy(User user);

    List<Ticket> findByAssignedTo(User technician);

    List<Ticket> findByStatus(TicketStatus status);

    List<Ticket> findByCreatedByAndStatus(User user, TicketStatus status);

    List<Ticket> findByAssignedToAndStatus(User technician, TicketStatus status);
}
