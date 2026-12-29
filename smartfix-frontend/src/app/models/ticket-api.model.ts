import { Category } from './category.model';

export type ApiPriority =
  'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type ApiTicketStatus =
  'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface CreateTicketRequest {
  title: string;
  description: string;
  categoryId: number;
  priority: ApiPriority;
}

export interface TechnicianResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface InterventionResponse {
  id: number;
  description: string;
  technician: TechnicianResponse | null;
  interventionDate: string;
}

export interface TicketStatusHistoryResponse {
  id: number;
  oldStatus: ApiTicketStatus | null;
  newStatus: ApiTicketStatus;
  changedByName: string | null;
  changedAt: string;
}

export interface TicketResponse {
  id: number;
  title: string;
  description: string;
  category: Category;
  priority: ApiPriority;
  status: ApiTicketStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TicketDetailsResponse extends TicketResponse {
  resolution: string | null;
  resolvedAt: string | null;
  assignedTechnician: TechnicianResponse | null;
  interventions: InterventionResponse[];
  statusHistory: TicketStatusHistoryResponse[];
}

export type ApiTicketHistoryEventType =
  'CREATED' | 'STATUS_CHANGED' | 'INTERVENTION';

export interface TicketHistoryEventResponse {
  eventId: string;
  ticketId: number;
  ticketTitle: string;
  eventType: ApiTicketHistoryEventType;
  description: string;
  timestamp: string;
  oldStatus: ApiTicketStatus | null;
  newStatus: ApiTicketStatus | null;
  ticketStatus: ApiTicketStatus;
  ticketCreatedAt: string;
  actorName: string | null;
}

export interface DashboardStatusCountResponse {
  status: ApiTicketStatus;
  count: number;
}

export interface DashboardActivityBucketResponse {
  week: number;
  startDay: number;
  endDay: number;
  created: number;
  resolved: number;
}

export interface DashboardActivityEventResponse {
  eventId: string;
  ticketId: number;
  ticketTitle: string;
  eventType: ApiTicketHistoryEventType;
  title: string;
  description: string;
  timestamp: string;
}

export interface DashboardResponse {
  firstName: string;
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  year: number;
  month: number;
  statusDistribution: DashboardStatusCountResponse[];
  monthlyActivity: DashboardActivityBucketResponse[];
  recentTickets: TicketResponse[];
  recentActivity: DashboardActivityEventResponse[];
}