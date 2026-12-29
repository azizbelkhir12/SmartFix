export type TicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export type TicketPriority =
  | 'Low'
  | 'Medium'
  | 'High'
  | 'Urgent';

export interface TicketEvent {
  id?: string;
  title: string;
  date: string;
  detail?: string;
  description?: string;
  kind?: 'created' | 'progress' | 'resolved';
}

export interface Ticket {
  id: string;
  subject: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  created: string;
  updated: string;
  description: string;
  events: TicketEvent[];

  technician?: Technician | null;
  interventions: Intervention[];
  resolution?: string | null;
}

export interface Technician {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface Intervention {
  id: number;
  description: string;
  date: string;
  technician?: Technician | null;
}

export interface HistoryEvent extends TicketEvent {
  ticketId: string;
  subject: string;
  ticketStatus: TicketStatus;
  ticketCreated: string;
  eventType: 'CREATED' | 'STATUS_CHANGED' | 'INTERVENTION';
  actorName: string | null;
  oldStatus: TicketStatus | null;
  newStatus: TicketStatus | null;
}