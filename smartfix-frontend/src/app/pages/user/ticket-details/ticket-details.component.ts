import {
  Component,
  DestroyRef,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';

import { Ticket, TicketEvent } from '../../../models/ticket.model';
import { mapTicketDetails } from '../../../models/ticket.mapper';
import { TicketService } from '../../../services/ticket.service';

@Component({
  selector: 'app-ticket-details',
  standalone: false,
  templateUrl: './ticket-details.component.html',
  styleUrl: './ticket-details.component.css'
})
export class TicketDetailsComponent implements OnInit, OnDestroy {

  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private ticketService = inject(TicketService);

  private subscription?: Subscription;

  ticketId = '';
  ticket: Ticket | undefined;

  loading = true;
  loadError = '';
  errorStatus = 0;

  ngOnInit(): void {

    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {

        this.ticketId = params.get('id') ?? '';
        this.loadTicket();
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  loadTicket(): void {

    this.subscription?.unsubscribe();

    this.ticket = undefined;
    this.loadError = '';
    this.errorStatus = 0;

    if (!/^\d+$/.test(this.ticketId)) {
      this.loading = false;
      return;
    }

    this.loading = true;

    this.subscription = this.ticketService
      .getTicketById(Number(this.ticketId))
      .subscribe({
        next: (response) => {
          this.ticket = mapTicketDetails(response);
          this.loading = false;
        },

        error: (error) => {
          this.loading = false;
          this.errorStatus = error.status ?? 0;

          if (this.errorStatus === 404) {
            return;
          }

          this.loadError = this.errorStatus === 401
            ? 'Your session has expired. Please log in again.'
            : 'Unable to load ticket details. Please try again.';
        },
      });
  }

  get technicianInitials(): string {

    const technician = this.ticket?.technician;

    if (!technician) {
      return '';
    }

    return (
      (technician.firstName?.charAt(0) ?? '') +
      (technician.lastName?.charAt(0) ?? '')
    ).toUpperCase();
  }

  get events(): TicketEvent[] {

    return [...(this.ticket?.events ?? [])]
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  get isResolved(): boolean {

    return this.ticket?.status === 'Resolved' ||
           this.ticket?.status === 'Closed';
  }

  get currentStep(): number {

    switch (this.ticket?.status) {

      case 'Open':
        return 0;

      case 'In Progress':
        return 1;

      case 'Resolved':
        return 2;

      case 'Closed':
        return 3;

      default:
        return -1;
    }
  }

  readonly steps = [
    { title: 'Submitted', icon: 'ticket' },
    { title: 'In Progress', icon: 'clock-3' },
    { title: 'Resolved', icon: 'circle-check' },
    { title: 'Closed', icon: 'lock-keyhole' }
  ];

  statusClass(status: string): string {

    return 'ws-status-' +
      status.toLowerCase().replace(/[\s_]+/g, '-');
  }

  priorityClass(priority: string): string {

    return 'ws-priority-' + priority.toLowerCase();
  }

  eventIcon(event: TicketEvent): string {

    switch (event.kind) {

      case 'resolved':
        return 'circle-check';

      case 'progress':
        return 'clock-3';

      default:
        return 'ticket';
    }
  }

}
