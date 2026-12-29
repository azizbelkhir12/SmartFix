package com.smartfix.service;

import com.smartfix.dto.CategoryResponse;
import com.smartfix.dto.CreateTicketRequest;
import com.smartfix.dto.DashboardActivityBucketResponse;
import com.smartfix.dto.DashboardActivityEventResponse;
import com.smartfix.dto.DashboardResponse;
import com.smartfix.dto.DashboardStatusCountResponse;
import com.smartfix.dto.InterventionResponse;
import com.smartfix.dto.TechnicianResponse;
import com.smartfix.dto.TicketDetailsResponse;
import com.smartfix.dto.TicketHistoryEventResponse;
import com.smartfix.dto.TicketResponse;
import com.smartfix.dto.TicketStatusHistoryResponse;
import com.smartfix.entity.Category;
import com.smartfix.entity.Intervention;
import com.smartfix.entity.Ticket;
import com.smartfix.entity.TicketHistory;
import com.smartfix.entity.User;
import com.smartfix.enums.TicketHistoryEventType;
import com.smartfix.enums.TicketStatus;
import com.smartfix.repository.CategoryRepository;
import com.smartfix.repository.InterventionRepository;
import com.smartfix.repository.TicketHistoryRepository;
import com.smartfix.repository.TicketRepository;
import com.smartfix.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final TicketHistoryRepository ticketHistoryRepository;
    private final InterventionRepository interventionRepository;

    public TicketService(
            TicketRepository ticketRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            TicketHistoryRepository ticketHistoryRepository,
            InterventionRepository interventionRepository
    ) {
        this.ticketRepository = ticketRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.ticketHistoryRepository = ticketHistoryRepository;
        this.interventionRepository = interventionRepository;
    }

    @Transactional
    public TicketResponse createTicket(
            CreateTicketRequest request,
            String email
    ) {

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Category category = categoryRepository
                .findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Category not found"
                ));

        Ticket ticket = new Ticket();

        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setCategory(category);
        ticket.setPriority(request.priority());
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setCreatedBy(currentUser);

        Ticket savedTicket = ticketRepository.save(ticket);

        TicketHistory history = new TicketHistory();

        history.setTicket(savedTicket);
        history.setOldStatus(null);
        history.setNewStatus(TicketStatus.OPEN);
        history.setChangedBy(currentUser);

        ticketHistoryRepository.save(history);

        return toResponse(savedTicket);
    }

    private TicketResponse toResponse(Ticket ticket) {

        Category category = ticket.getCategory();

        return new TicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),

                new CategoryResponse(
                        category.getId(),
                        category.getName(),
                        category.getDescription()
                ),

                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getMyTickets(String email) {

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        return ticketRepository
                .findByCreatedByOrderByCreatedAtDesc(currentUser)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketDetailsResponse getTicketDetails(Long ticketId, String email) {

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        if (ticket.getCreatedBy() == null ||
                !ticket.getCreatedBy().getId().equals(currentUser.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Ticket not found"
            );
        }

        Category category = ticket.getCategory();

        List<InterventionResponse> interventions =
                interventionRepository.findByTicket(ticket)
                        .stream()
                        .sorted(Comparator.comparing(
                                Intervention::getInterventionDate,
                                Comparator.nullsLast(Comparator.naturalOrder())
                        ))
                        .map(this::toInterventionResponse)
                        .toList();

        List<TicketStatusHistoryResponse> statusHistory =
                ticketHistoryRepository.findByTicketOrderByChangedAtDesc(ticket)
                        .stream()
                        .map(this::toStatusHistoryResponse)
                        .toList();

        return new TicketDetailsResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                new CategoryResponse(
                        category.getId(),
                        category.getName(),
                        category.getDescription()
                ),
                ticket.getPriority(),
                ticket.getStatus(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt(),
                ticket.getResolution(),
                ticket.getResolvedAt(),
                toTechnicianResponse(ticket.getAssignedTo()),
                interventions,
                statusHistory
        );
    }

    private TechnicianResponse toTechnicianResponse(User user) {

        if (user == null) {
            return null;
        }

        return new TechnicianResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail()
        );
    }

    private InterventionResponse toInterventionResponse(Intervention intervention) {

        return new InterventionResponse(
                intervention.getId(),
                intervention.getDescription(),
                toTechnicianResponse(intervention.getTechnician()),
                intervention.getInterventionDate()
        );
    }

    private TicketStatusHistoryResponse toStatusHistoryResponse(
            TicketHistory history
    ) {

        User changedBy = history.getChangedBy();

        String changedByName = changedBy == null
                ? null
                : changedBy.getFirstName() + " " + changedBy.getLastName();

        return new TicketStatusHistoryResponse(
                history.getId(),
                history.getOldStatus(),
                history.getNewStatus(),
                changedByName,
                history.getChangedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<TicketHistoryEventResponse> getTicketHistory(String email) {

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        return getTicketHistoryForUser(currentUser);
    }

    private List<TicketHistoryEventResponse> getTicketHistoryForUser(
            User currentUser
    ) {

        List<TicketHistoryEventResponse> events = new ArrayList<>();

        for (TicketHistory history :
                ticketHistoryRepository.findByOwnerIdOrderByChangedAtDesc(
                        currentUser.getId())) {

            events.add(toHistoryEvent(history));
        }

        for (Intervention intervention :
                interventionRepository.findByOwnerIdOrderByInterventionDateDesc(
                        currentUser.getId())) {

            events.add(toInterventionEvent(intervention));
        }

        return events.stream()
                .sorted(Comparator
                        .comparing(
                                TicketHistoryEventResponse::timestamp,
                                Comparator.nullsLast(Comparator.reverseOrder())
                        )
                        .thenComparing(
                                TicketHistoryEventResponse::eventId,
                                Comparator.reverseOrder()
                        ))
                .toList();
    }

    private TicketHistoryEventResponse toHistoryEvent(TicketHistory history) {

        Ticket ticket = history.getTicket();

        TicketStatus oldStatus = history.getOldStatus();
        TicketStatus newStatus = history.getNewStatus();
        String actor = toActorName(history.getChangedBy());

        TicketHistoryEventType eventType = oldStatus == null
                ? TicketHistoryEventType.CREATED
                : TicketHistoryEventType.STATUS_CHANGED;

        String description;

        if (eventType == TicketHistoryEventType.CREATED) {
            description = actor == null
                    ? "Ticket submitted"
                    : "Ticket submitted by " + actor;
        } else {
            String base = "Status changed from " +
                    statusLabel(oldStatus) +
                    " to " +
                    statusLabel(newStatus);

            description = actor == null
                    ? base
                    : base + " by " + actor;
        }

        return new TicketHistoryEventResponse(
                "HISTORY-" + history.getId(),
                ticket.getId(),
                ticket.getTitle(),
                eventType,
                description,
                history.getChangedAt(),
                oldStatus,
                newStatus,
                ticket.getStatus(),
                ticket.getCreatedAt(),
                actor
        );
    }

    private TicketHistoryEventResponse toInterventionEvent(
            Intervention intervention
    ) {

        Ticket ticket = intervention.getTicket();

        return new TicketHistoryEventResponse(
                "INTERVENTION-" + intervention.getId(),
                ticket.getId(),
                ticket.getTitle(),
                TicketHistoryEventType.INTERVENTION,
                intervention.getDescription(),
                intervention.getInterventionDate(),
                null,
                null,
                ticket.getStatus(),
                ticket.getCreatedAt(),
                toActorName(intervention.getTechnician())
        );
    }

    private String toActorName(User user) {

        if (user == null) {
            return null;
        }

        String name = (user.getFirstName() + " " + user.getLastName()).trim();

        return name.isBlank() ? null : name;
    }

    private String statusLabel(TicketStatus status) {

        if (status == null) {
            return "None";
        }

        return Arrays.stream(status.name().split("_"))
                .map(part -> Character.toUpperCase(part.charAt(0)) +
                        part.substring(1).toLowerCase(Locale.ROOT))
                .collect(Collectors.joining(" "));
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(String email) {

        User currentUser = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"
                ));

        Long ownerId = currentUser.getId();

        Map<TicketStatus, Long> counts = new EnumMap<>(TicketStatus.class);

        for (TicketRepository.StatusCountProjection row :
                ticketRepository.countByStatusForOwner(ownerId)) {

            counts.put(row.getStatus(), row.getCount());
        }

        long open = counts.getOrDefault(TicketStatus.OPEN, 0L);
        long inProgress = counts.getOrDefault(TicketStatus.IN_PROGRESS, 0L);
        long resolved = counts.getOrDefault(TicketStatus.RESOLVED, 0L);
        long closed = counts.getOrDefault(TicketStatus.CLOSED, 0L);
        long total = open + inProgress + resolved + closed;

        List<DashboardStatusCountResponse> statusDistribution =
                Arrays.stream(TicketStatus.values())
                        .map(status -> new DashboardStatusCountResponse(
                                status,
                                counts.getOrDefault(status, 0L)
                        ))
                        .toList();

        YearMonth currentMonth = YearMonth.now();
        LocalDateTime monthStart = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime monthEnd = currentMonth
                .plusMonths(1)
                .atDay(1)
                .atStartOfDay();

        List<LocalDateTime> createdDates =
                ticketRepository.findCreatedAtByOwnerIdBetween(
                        ownerId,
                        monthStart,
                        monthEnd
                );

        List<LocalDateTime> resolutionDates =
                ticketHistoryRepository
                        .findResolutionTimestampsByOwnerIdBetween(
                                ownerId,
                                monthStart,
                                monthEnd,
                                List.of(
                                        TicketStatus.RESOLVED,
                                        TicketStatus.CLOSED
                                )
                        );

        int lastDay = currentMonth.lengthOfMonth();
        int[] startDays = {1, 8, 15, 22};
        List<DashboardActivityBucketResponse> monthlyActivity =
                new ArrayList<>();

        for (int i = 0; i < startDays.length; i++) {

            int startDay = startDays[i];
            int endDay = i == 3 ? lastDay : startDay + 6;

            long createdCount = createdDates.stream()
                    .filter(Objects::nonNull)
                    .filter(date -> date.getDayOfMonth() >= startDay &&
                            date.getDayOfMonth() <= endDay)
                    .count();

            long resolvedCount = resolutionDates.stream()
                    .filter(Objects::nonNull)
                    .filter(date -> date.getDayOfMonth() >= startDay &&
                            date.getDayOfMonth() <= endDay)
                    .count();

            monthlyActivity.add(new DashboardActivityBucketResponse(
                    i + 1,
                    startDay,
                    endDay,
                    createdCount,
                    resolvedCount
            ));
        }

        List<TicketResponse> recentTickets =
                ticketRepository.findRecentByOwnerId(
                        ownerId,
                        PageRequest.of(0, 4)
                ).stream()
                        .map(this::toResponse)
                        .toList();

        List<DashboardActivityEventResponse> recentActivity =
                getTicketHistoryForUser(currentUser).stream()
                        .limit(3)
                        .map(this::toDashboardActivityEvent)
                        .toList();

        return new DashboardResponse(
                currentUser.getFirstName(),
                total,
                open,
                inProgress,
                resolved,
                closed,
                currentMonth.getYear(),
                currentMonth.getMonthValue(),
                statusDistribution,
                monthlyActivity,
                recentTickets,
                recentActivity
        );
    }

    private DashboardActivityEventResponse toDashboardActivityEvent(
            TicketHistoryEventResponse event
    ) {

        String title;

        switch (event.eventType()) {

            case CREATED:
                title = "Ticket created";
                break;

            case INTERVENTION:
                title = "Technician intervention";
                break;

            default:
                title = event.newStatus() == null
                        ? "Status changed"
                        : "Status changed to " +
                        statusLabel(event.newStatus());
        }

        return new DashboardActivityEventResponse(
                event.eventId(),
                event.ticketId(),
                event.ticketTitle(),
                event.eventType(),
                title,
                event.description(),
                event.timestamp()
        );
    }
}
