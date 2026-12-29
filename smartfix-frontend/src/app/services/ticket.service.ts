import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreateTicketRequest,
  DashboardResponse,
  TicketDetailsResponse,
  TicketHistoryEventResponse,
  TicketResponse,
} from '../models/ticket-api.model';

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/tickets';

  createTicket(request: CreateTicketRequest): Observable<TicketResponse> {
    return this.http.post<TicketResponse>(this.apiUrl, request);
  }

  getMyTickets(): Observable<TicketResponse[]> {
  return this.http.get<TicketResponse[]>(
    `${this.apiUrl}/me`
  );
}

  getTicketById(id: number): Observable<TicketDetailsResponse> {
    return this.http.get<TicketDetailsResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  getTicketHistory(): Observable<TicketHistoryEventResponse[]> {
    return this.http.get<TicketHistoryEventResponse[]>(
      `${this.apiUrl}/history`
    );
  }

  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(
      `${this.apiUrl}/dashboard`
    );
  }
}
