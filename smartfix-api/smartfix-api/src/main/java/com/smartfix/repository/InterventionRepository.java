package com.smartfix.repository;

import com.smartfix.entity.Intervention;
import com.smartfix.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterventionRepository extends JpaRepository<Intervention, Long> {

    List<Intervention> findByTicket(Ticket ticket);
}
