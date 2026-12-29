package com.smartfix.repository;

import com.smartfix.entity.Ticket;
import com.smartfix.entity.User;
import com.smartfix.enums.TicketStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findByCreatedBy(User user);

    List<Ticket> findByAssignedTo(User technician);

    List<Ticket> findByStatus(TicketStatus status);

    List<Ticket> findByCreatedByAndStatus(User user, TicketStatus status);

    List<Ticket> findByAssignedToAndStatus(User technician, TicketStatus status);

    List<Ticket> findByCreatedByOrderByCreatedAtDesc(User user);

    interface StatusCountProjection {
        TicketStatus getStatus();
        long getCount();
    }

    @Query("""
            select t.status as status, count(t) as count
            from Ticket t
            where t.createdBy.id = :ownerId
            group by t.status
            """)
    List<StatusCountProjection> countByStatusForOwner(
            @Param("ownerId") Long ownerId
    );

    @Query("""
            select t from Ticket t
            join fetch t.category
            where t.createdBy.id = :ownerId
            order by t.createdAt desc, t.id desc
            """)
    List<Ticket> findRecentByOwnerId(
            @Param("ownerId") Long ownerId,
            Pageable pageable
    );

    @Query("""
            select t.createdAt from Ticket t
            where t.createdBy.id = :ownerId
              and t.createdAt >= :start
              and t.createdAt < :end
            """)
    List<LocalDateTime> findCreatedAtByOwnerIdBetween(
            @Param("ownerId") Long ownerId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );
}
