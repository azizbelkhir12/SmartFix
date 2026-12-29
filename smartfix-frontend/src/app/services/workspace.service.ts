import { Injectable } from '@angular/core';
import { Ticket } from '../models/ticket.model';

@Injectable({
  providedIn: 'root'
})
export class WorkspaceService {
private tickets: Ticket[] = [];

  getTickets(): Ticket[] {
    return [...this.tickets];
  }

  getTicketById(id: string): Ticket | undefined {

    return this.tickets.find(
      ticket => ticket.id === id
    );
  }
}
