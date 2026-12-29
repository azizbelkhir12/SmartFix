import { Component, OnInit, inject } from '@angular/core';

import { HistoryEvent, TicketEvent, TicketStatus } from '../../../models/ticket.model';
import { mapTicketHistoryEvent } from '../../../models/ticket.mapper';
import { TicketService } from '../../../services/ticket.service';

interface HistoryTicketSummary {
  id: string;
  subject: string;
  status: TicketStatus;
  created: string;
}

@Component({
  selector: 'app-ticket-history',
  standalone: false,
  templateUrl: './ticket-history.component.html',
  styleUrl: './ticket-history.component.css'
})
export class TicketHistoryComponent implements OnInit {

  private ticketService = inject(TicketService);

  eventsList: HistoryEvent[] = [];

  loading = true;
  loadError = '';

  search = '';
  status = '';
  kind = '';
  date = '';

  readonly statuses = [
    'Open',
    'In Progress',
    'Resolved',
    'Closed'
  ];

  readonly activityTypes = [
    { value: 'created', label: 'Ticket created' },
    { value: 'progress', label: 'In progress' },
    { value: 'resolved', label: 'Resolved' }
  ];

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.loading = true;
    this.loadError = '';

    this.ticketService.getTicketHistory().subscribe({
      next: (response) => {
        this.eventsList = response.map(mapTicketHistoryEvent);
        this.loading = false;
      },

      error: (error) => {
        this.loading = false;

        this.loadError = error.status === 401
          ? 'Your session has expired. Please log in again.'
          : 'Unable to load ticket history. Please try again.';
      },
    });
  }

  get matchingEvents(): HistoryEvent[] {

    const query = this.search.trim().toLowerCase();

    return this.eventsList.filter(event => {

      const matchesSearch =
        !query ||
        event.ticketId.toLowerCase().includes(query) ||
        event.subject.toLowerCase().includes(query);

      const matchesStatus =
        !this.status || event.ticketStatus === this.status;

      const matchesDate =
        !this.date ||
        event.ticketCreated.slice(0, 10) >= this.date;

      return matchesSearch &&
        matchesStatus &&
        matchesDate;
    });
  }

  get filteredTickets(): HistoryTicketSummary[] {

    const seen = new Map<string, HistoryTicketSummary>();

    for (const event of this.matchingEvents) {

      if (!seen.has(event.ticketId)) {
        seen.set(event.ticketId, {
          id: event.ticketId,
          subject: event.subject,
          status: event.ticketStatus,
          created: event.ticketCreated
        });
      }
    }

    return Array.from(seen.values());
  }

  get events(): HistoryEvent[] {

    return this.matchingEvents
      .filter(event =>
        !this.kind || event.kind === this.kind
      )
      .sort((a, b) =>
        b.date.localeCompare(a.date)
      );
  }

  get hasFilters(): boolean {
    return !!(
      this.search ||
      this.status ||
      this.kind ||
      this.date
    );
  }

  clearFilters(): void {
    this.search = '';
    this.status = '';
    this.kind = '';
    this.date = '';
  }

  eventIcon(event: HistoryEvent): string {

    if (event.eventType === 'INTERVENTION') {
      return 'wrench';
    }

    switch (event.kind) {

      case 'resolved':
        return 'circle-check';

      case 'progress':
        return 'clock-3';

      default:
        return 'ticket';
    }
  }

  eventClass(event: TicketEvent): string {
    return 'ws-event-' + (event.kind || 'created');
  }

}
