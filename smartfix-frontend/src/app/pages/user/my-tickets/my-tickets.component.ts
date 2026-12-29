import { Component, OnInit, inject } from '@angular/core';
import { Ticket } from '../../../models/ticket.model';
import { mapTicket } from '../../../models/ticket.mapper';
import { TicketService } from '../../../services/ticket.service';

@Component({
  selector: 'app-my-tickets',
  standalone: false,
  templateUrl: './my-tickets.component.html',
  styleUrl: './my-tickets.component.css',
})
export class MyTicketsComponent implements OnInit {
  tickets: Ticket[] = [];

  private ticketService = inject(TicketService);

  loading = true;
  loadError = '';

  search = '';
  status = '';
  priority = '';
  category = '';
  date = '';
  sort = 'newest';

  page = 1;
  readonly pageSize = 6;

  statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];

  priorities = ['Low', 'Medium', 'High', 'Urgent'];

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    this.loading = true;
    this.loadError = '';

    this.ticketService.getMyTickets().subscribe({
      next: (response) => {
        this.tickets = response.map(mapTicket);
        this.loading = false;
      },

      error: (error) => {
        this.loading = false;

        this.loadError =
          error.status === 401
            ? 'Your session has expired. Please log in again.'
            : 'Unable to load your tickets. Please try again.';
      },
    });
  }

  get categories(): string[] {
    return [...new Set(this.tickets.map((ticket) => ticket.category))].sort();
  }

  get filteredTickets(): Ticket[] {
    const query = this.search.trim().toLowerCase();

    const result = this.tickets.filter((ticket) => {
      const matchesSearch =
        !query ||
        String(ticket.id).toLowerCase().includes(query) ||
        ticket.subject.toLowerCase().includes(query);

      const matchesStatus = !this.status || ticket.status === this.status;

      const matchesPriority =
        !this.priority || ticket.priority === this.priority;

      const matchesCategory =
        !this.category || ticket.category === this.category;

      const matchesDate =
        !this.date || ticket.created.slice(0, 10) >= this.date;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesDate
      );
    });

    return result.sort((a, b) => {
      switch (this.sort) {
        case 'oldest':
          return a.created.localeCompare(b.created);

        case 'subject':
          return a.subject.localeCompare(b.subject);

        case 'priority':
          return (
            this.priorities.indexOf(b.priority) -
            this.priorities.indexOf(a.priority)
          );

        default:
          return b.created.localeCompare(a.created);
      }
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredTickets.length / this.pageSize));
  }

  get paginatedTickets(): Ticket[] {
    const start = (this.page - 1) * this.pageSize;

    return this.filteredTickets.slice(start, start + this.pageSize);
  }

  get hasFilters(): boolean {
    return !!(
      this.search ||
      this.status ||
      this.priority ||
      this.category ||
      this.date
    );
  }

  get firstResult(): number {
    return this.filteredTickets.length
      ? (this.page - 1) * this.pageSize + 1
      : 0;
  }

  get lastResult(): number {
    return Math.min(this.page * this.pageSize, this.filteredTickets.length);
  }

  resetPage(): void {
    this.page = 1;
  }

  clearFilters(): void {
    this.search = '';
    this.status = '';
    this.priority = '';
    this.category = '';
    this.date = '';
    this.sort = 'newest';
    this.page = 1;
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  statusClass(status: string): string {
    return 'ws-status-' + status.toLowerCase().replace(/[\s_]+/g, '-');
  }

  priorityClass(priority: string): string {
    return 'ws-priority-' + priority.toLowerCase();
  }

  statusIcon(status: string): string {
    switch (status.toLowerCase().replace(/_/g, ' ')) {
      case 'resolved':
      case 'closed':
        return 'circle-check';

      case 'in progress':
        return 'clock-3';

      default:
        return 'circle';
    }
  }
}
