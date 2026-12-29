package com.smartfix.repository;

import com.smartfix.entity.Ticket;
import com.smartfix.entity.TicketHistory;
import com.smartfix.enums.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

public interface TicketHistoryRepository extends JpaRepository<TicketHistory, Long> {

    List<TicketHistory> findByTicketOrderByChangedAtDesc(Ticket ticket);

    @Query("""
            select h from TicketHistory h
            join fetch h.ticket t
            join fetch t.createdBy owner
            left join fetch h.changedBy
            where owner.id = :ownerId
            order by h.changedAt desc, h.id desc
            """)
    List<TicketHistory> findByOwnerIdOrderByChangedAtDesc(
            @Param("ownerId") Long ownerId
    );

    @Query("""
            select h.changedAt from TicketHistory h
            join h.ticket t
            where t.createdBy.id = :ownerId
              and h.changedAt >= :start
              and h.changedAt < :end
              and h.newStatus in :finishedStatuses
              and (h.oldStatus is null or h.oldStatus not in :finishedStatuses)
            """)
    List<LocalDateTime> findResolutionTimestampsByOwnerIdBetween(
            @Param("ownerId") Long ownerId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end,
            @Param("finishedStatuses") Collection<TicketStatus> finishedStatuses
    );
}
