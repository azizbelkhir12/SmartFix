import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

  menuOpen = false;

  readonly currentYear = new Date().getFullYear();

  readonly features = [
    {
      icon: 'ticket',
      title: 'Ticket Management',
      text: 'Create, organize and track IT support requests. Every issue in one place, nothing slipping through the cracks.',
      note: 'Bring clarity to every request',
      color: 'blue'
    },
    {
      icon: 'users',
      title: 'Technician Management',
      text: 'Assign tickets and coordinate technical teams. Connect the right people to the right problems.',
      note: 'Help your team work as one',
      color: 'violet'
    },
    {
      icon: 'clock-3',
      title: 'Priority & SLA Tracking',
      text: 'Monitor deadlines and identify overdue tickets. Focus on what matters and keep your commitments.',
      note: 'Stay one step ahead',
      color: 'amber'
    },
    {
      icon: 'history',
      title: 'Activity History',
      text: 'Follow ticket updates and intervention records. Get the full story behind every resolution.',
      note: 'Keep everyone in the loop',
      color: 'green'
    }
  ];

  readonly steps = [
    {
      icon: 'send',
      number: '01',
      title: 'Submit a support ticket',
      text: 'Something not working? Share the details and create a request in a few clicks.'
    },
    {
      icon: 'user-round-check',
      number: '02',
      title: 'Meet your technician',
      text: 'Your request reaches the right expert, so help is always on its way.'
    },
    {
      icon: 'circle-check',
      number: '03',
      title: 'Track the resolution',
      text: 'Stay informed at every step, from the first update to a problem solved.'
    }
  ];

  readonly companies = [
    { icon: 'layers', name: 'Layers' },
    { icon: 'network', name: 'Sisyphus' },
    { icon: 'command', name: 'Circooles' },
    { icon: 'hexagon', name: 'Catalog' },
    { icon: 'sparkles', name: 'Quotient' }
  ];

  readonly statistics = [
    {
      label: 'Total tickets',
      value: 128,
      icon: 'ticket',
      color: 'blue',
      note: '12% from last month'
    },
    {
      label: 'In progress',
      value: 24,
      icon: 'clock-3',
      color: 'amber',
      note: '8 assigned technicians'
    },
    {
      label: 'Resolved',
      value: 98,
      icon: 'circle-check',
      color: 'green',
      note: '96% resolution rate'
    }
  ];

  readonly recentTickets = [
    {
      id: 'TK-1042',
      title: 'Unable to connect to VPN',
      category: 'Network',
      status: 'In progress',
      priority: 'High',
      assignee: 'JD'
    },
    {
      id: 'TK-1041',
      title: 'Laptop running slowly',
      category: 'Hardware',
      status: 'Open',
      priority: 'Medium',
      assignee: 'AM'
    },
    {
      id: 'TK-1040',
      title: 'Email access issue',
      category: 'Software',
      status: 'Resolved',
      priority: 'Low',
      assignee: 'SK'
    }
  ];

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

}
