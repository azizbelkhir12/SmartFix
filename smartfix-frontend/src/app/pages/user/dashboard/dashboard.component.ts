import { Component, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../../../services/auth.service';
import { TicketService } from '../../../services/ticket.service';
import { mapTicket } from '../../../models/ticket.mapper';
import { DashboardResponse } from '../../../models/ticket-api.model';
import { Ticket } from '../../../models/ticket.model';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly ticketService = inject(TicketService);
  private readonly router = inject(Router);

  dashboard: DashboardResponse | null = null;

  loading = true;
  loadError = '';

  private skipNextNavigation = true;

  get firstName(): string {
    return this.dashboard?.firstName ||
      this.authService.getCurrentUser()?.firstName ||
      'User';
  }

  get currentDate(): Date {

    const now = new Date();
    const year = this.dashboard?.year ?? now.getFullYear();
    const month = this.dashboard
      ? this.dashboard.month - 1
      : now.getMonth();

    return new Date(year, month, 1);
  }

  readonly chartGrid = [0, 1, 2, 3, 4];

  readonly quickActions = [
    {
      title: 'Create a support request',
      description: 'Tell us what’s getting in your way',
      to: '/user/tickets/new',
      icon: 'plus'
    },
    {
      title: 'Review your ticket history',
      description: 'Every update, in one place',
      to: '/user/history',
      icon: 'history'
    },
    {
      title: 'Manage your profile',
      description: 'Keep your details up to date',
      to: '/user/profile',
      icon: 'user-round'
    }
  ];

  constructor() {

    this.router.events.pipe(
      filter((event): event is NavigationEnd =>
        event instanceof NavigationEnd
      ),
      takeUntilDestroyed()
    ).subscribe(() => {

      if (this.skipNextNavigation) {
        this.skipNextNavigation = false;
        return;
      }

      if (this.router.url.split('?')[0] === '/user/dashboard') {
        this.loadDashboard();
      }
    });
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    this.loading = true;
    this.loadError = '';

    this.ticketService.getDashboard().subscribe({
      next: (response) => {
        this.dashboard = response;
        this.loading = false;
      },

      error: (error) => {
        this.loading = false;

        this.loadError = error.status === 401
          ? 'Your session has expired. Please log in again.'
          : 'Unable to load your dashboard. Please try again.';
      },
    });
  }

  private statusCount(status: string): number {

    return this.dashboard?.statusDistribution
      .find(entry => entry.status === status)?.count ?? 0;
  }

  get stats() {

    const total = this.dashboard?.totalTickets ?? 0;
    const open = this.statusCount('OPEN');
    const progress = this.statusCount('IN_PROGRESS');
    const resolved = this.statusCount('RESOLVED') +
      this.statusCount('CLOSED');

    return { total, open, progress, resolved };
  }

  get statCards() {

    return [
      {
        label: 'Total Tickets',
        value: this.stats.total,
        icon: 'ticket',
        kind: 'blue',
        note: 'All your support requests',
        search: {}
      },
      {
        label: 'Open',
        value: this.stats.open,
        icon: 'circle-dot',
        kind: 'violet',
        note: 'Waiting for our IT team',
        search: { status: 'Open' }
      },
      {
        label: 'In Progress',
        value: this.stats.progress,
        icon: 'clock-3',
        kind: 'amber',
        note: 'We’re working on it',
        search: { status: 'In Progress' }
      },
      {
        label: 'Resolved',
        value: this.stats.resolved,
        icon: 'circle-check',
        kind: 'green',
        note: 'Back to a better workday',
        search: { status: 'Resolved,Closed' }
      }
    ];
  }

  get groups() {

    return [
      {
        name: 'Open',
        count: this.statusCount('OPEN'),
        kind: 'violet'
      },
      {
        name: 'In Progress',
        count: this.statusCount('IN_PROGRESS'),
        kind: 'amber'
      },
      {
        name: 'Resolved & closed',
        count: this.statusCount('RESOLVED') +
          this.statusCount('CLOSED'),
        kind: 'green'
      }
    ];
  }

  get recentTickets(): Ticket[] {
    return (this.dashboard?.recentTickets ?? []).map(mapTicket);
  }

  get events() {

    return (this.dashboard?.recentActivity ?? []).map(event => ({
      id: event.eventId,
      ticketId: String(event.ticketId),
      title: event.title,
      subject: event.ticketTitle,
      date: event.timestamp
    }));
  }

  get monthLabel(): string {

    return this.currentDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }

  get shortMonth(): string {

    return this.currentDate.toLocaleDateString('en-US', {
      month: 'short'
    });
  }

  get chartData() {

    return (this.dashboard?.monthlyActivity ?? []).map(bucket => ({
      startDay: bucket.startDay,
      created: bucket.created,
      resolved: bucket.resolved
    }));
  }

  get max(): number {

    return Math.max(
      4,
      ...this.chartData.map(d => d.created)
    );
  }

  get points(): string {

    return this.chartData.map((d, i) =>
      `${45 + i * 175},${160 - d.created / this.max * 125}`
    ).join(' ');
  }

  get resolvedPoints(): string {

    return this.chartData.map((d, i) =>
      `${45 + i * 175},${160 - d.resolved / this.max * 125}`
    ).join(' ');
  }

  get polygonPoints(): string {
    return `45,160 ${this.points} 570,160`;
  }

  get donutBackground(): string {

    if (!this.stats.total) {
      return 'var(--border)';
    }

    const open = this.stats.open / this.stats.total * 100;

    const progress =
      this.stats.progress / this.stats.total * 100;

    return `conic-gradient(
      var(--violet) 0% ${open}%,
      var(--warning) ${open}% ${open + progress}%,
      var(--success) ${open + progress}% 100%
    )`;
  }

  percentage(count: number): number {

    return this.stats.total
      ? Math.round(count / this.stats.total * 100)
      : 0;
  }

  formatCount(value: number): string {
    return value.toString().padStart(2, '0');
  }

  gridValue(index: number): number {
    return Math.round(index * this.max / 4);
  }

  chartY(value: number): number {
    return 160 - value / this.max * 125;
  }

  statusClass(status: string): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

}
