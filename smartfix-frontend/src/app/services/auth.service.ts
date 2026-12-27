import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  AuthUser,
} from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:8080/api/auth';

  private readonly tokenKey = 'smartfix_token';
  private readonly userKey = 'smartfix_user';

  private readonly currentUserSubject = new BehaviorSubject<AuthUser | null>(
    this.loadUser(),
  );

  readonly currentUser$ = this.currentUserSubject.asObservable();

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, request)
      .pipe(tap((response) => this.saveSession(response)));
  }

  private saveSession(response: AuthResponse): void {
    const user: AuthUser = {
      id: response.id,
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      role: response.role,
    };

    sessionStorage.setItem(this.tokenKey, response.token);

    sessionStorage.setItem(this.userKey, JSON.stringify(user));

    this.currentUserSubject.next(user);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.tokenKey);
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();

    if (!token) {
      return false;
    }

    try {
      const payload = token.split('.')[1];

      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');

      const decoded = JSON.parse(atob(normalized));

      return typeof decoded.exp === 'number' && decoded.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  logout(): void {
    sessionStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.userKey);

    this.currentUserSubject.next(null);
  }

  private loadUser(): AuthUser | null {
    try {
      if (!this.isAuthenticated()) {
        sessionStorage.removeItem(this.tokenKey);
        sessionStorage.removeItem(this.userKey);

        return null;
      }

      const user = sessionStorage.getItem(this.userKey);

      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  }
}
