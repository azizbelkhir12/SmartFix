import { Component, inject, ViewEncapsulation } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-employee-workspace',
  standalone: false,
  templateUrl: './employee-workspace.component.html',
  styleUrl: './employee-workspace.component.css',
  encapsulation: ViewEncapsulation.None
})
export class EmployeeWorkspaceComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  collapsed = false;
  mobileOpen = false;
  notificationsOpen = false;
  userMenuOpen = false;

  pathname = this.router.url.split('?')[0];

  readonly year = new Date().getFullYear();

  readonly navItems = [
    {
      title: 'Overview',
      to: '/user/dashboard',
      icon: 'layout-dashboard',
    },
    {
      title: 'My Tickets',
      to: '/user/tickets',
      icon: 'ticket',
    },
    {
      title: 'Create Ticket',
      to: '/user/tickets/new',
      icon: 'plus',
    },
    {
      title: 'Ticket History',
      to: '/user/history',
      icon: 'history',
    },
    {
      title: 'My Profile',
      to: '/user/profile',
      icon: 'user-round',
    },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        this.pathname = event.urlAfterRedirects.split('?')[0];

        this.mobileOpen = false;
        this.notificationsOpen = false;
        this.userMenuOpen = false;
      });
  }

  get profile() {
    return this.authService.getCurrentUser();
  }

  get initials(): string {
    return (
      (this.profile?.firstName.charAt(0) ?? '') +
      (this.profile?.lastName.charAt(0) ?? '')
    ).toUpperCase();
  }

  get title(): string {
    if (this.pathname === '/user/tickets/new') {
      return 'Create Ticket';
    }

    if (this.pathname.startsWith('/user/tickets/')) {
      return 'Ticket Details';
    }

    return (
      this.navItems.find((item) => item.to === this.pathname)?.title ??
      'Workspace'
    );
  }

  isActive(path: string): boolean {
    if (path === '/user/tickets') {
      return (
        this.pathname === path ||
        (this.pathname.startsWith('/user/tickets/') &&
          this.pathname !== '/user/tickets/new')
      );
    }

    return this.pathname === path;
  }

  toggleSidebar(): void {
    this.collapsed = !this.collapsed;
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;
    this.userMenuOpen = false;
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
    this.notificationsOpen = false;
  }

  logout(): void {
    this.authService.logout();

    this.router.navigate(['/login']);
  }
}
