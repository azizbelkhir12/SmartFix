package com.smartfix.repository;

import com.smartfix.entity.Intervention;
import com.smartfix.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InterventionRepository extends JpaRepository<Intervention, Long> {

    List<Intervention> findByTicket(Ticket ticket);

    @Query("""
            select i from Intervention i
            join fetch i.ticket t
            join fetch t.createdBy owner
            join fetch i.technician
            where owner.id = :ownerId
            order by i.interventionDate desc, i.id desc
            """)
    List<Intervention> findByOwnerIdOrderByInterventionDateDesc(
            @Param("ownerId") Long ownerId
    );
}
