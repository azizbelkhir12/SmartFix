import {
  HistoryEvent,
  Ticket,
  TicketEvent,
  TicketPriority,
  TicketStatus
} from './ticket.model';

import {
  ApiPriority,
  ApiTicketStatus,
  TicketDetailsResponse,
  TicketHistoryEventResponse,
  TicketResponse,
  TicketStatusHistoryResponse
} from './ticket-api.model';

const priorityMap: Record<ApiPriority, TicketPriority> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent'
};

const statusMap: Record<ApiTicketStatus, TicketStatus> = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed'
};

export function mapTicket(response: TicketResponse): Ticket {

  return {
    id: String(response.id),
    subject: response.title,
    description: response.description,
    category: response.category.name,
    priority: priorityMap[response.priority],
    status: statusMap[response.status],
    created: response.createdAt,
    updated: response.updatedAt,
    events: [],
    interventions: []
  };
}

function eventKind(status: ApiTicketStatus): TicketEvent['kind'] {

  switch (status) {
    case 'OPEN':
      return 'created';

    case 'IN_PROGRESS':
      return 'progress';

    case 'RESOLVED':
    case 'CLOSED':
      return 'resolved';
  }
}

function mapStatusHistoryEvent(
  entry: TicketStatusHistoryResponse
): TicketEvent {

  const previous = entry.oldStatus
    ? statusMap[entry.oldStatus]
    : null;
  const current = statusMap[entry.newStatus];
  const actor = entry.changedByName?.trim();
  const statusDetail = previous
    ? `From ${previous} to ${current}`
    : '';

  return {
    id: String(entry.id),
    title: previous
      ? `Status changed to ${current}`
      : 'Ticket submitted',
    date: entry.changedAt,
    kind: eventKind(entry.newStatus),
    detail: actor
      ? (previous
          ? `${statusDetail} by ${actor}`
          : `Submitted by ${actor}`)
      : statusDetail
  };
}

export function mapTicketDetails(
  response: TicketDetailsResponse
): Ticket {

  return {
    ...mapTicket(response),
    resolution: response.resolution ?? null,
    technician: response.assignedTechnician ?? null,
    interventions: (response.interventions ?? []).map((intervention) => ({
      id: intervention.id,
      description: intervention.description,
      date: intervention.interventionDate,
      technician: intervention.technician ?? null
    })),
    events: (response.statusHistory ?? []).map(mapStatusHistoryEvent)
  };
}

export function mapTicketHistoryEvent(
  response: TicketHistoryEventResponse
): HistoryEvent {

  const oldStatus = response.oldStatus
    ? statusMap[response.oldStatus]
    : null;
  const newStatus = response.newStatus
    ? statusMap[response.newStatus]
    : null;

  let title: string;
  let kind: TicketEvent['kind'];

  switch (response.eventType) {

    case 'CREATED':
      title = 'Ticket created';
      kind = 'created';
      break;

    case 'INTERVENTION':
      title = 'Technician intervention';
      kind = 'progress';
      break;

    default:
      title = newStatus
        ? `Status changed to ${newStatus}`
        : 'Status changed';
      kind = response.newStatus
        ? eventKind(response.newStatus)
        : 'created';
  }

  return {
    id: response.eventId,
    title,
    date: response.timestamp,
    description: response.description,
    kind,
    ticketId: String(response.ticketId),
    subject: response.ticketTitle,
    ticketStatus: statusMap[response.ticketStatus],
    ticketCreated: response.ticketCreatedAt,
    eventType: response.eventType,
    actorName: response.actorName,
    oldStatus,
    newStatus
  };
}
