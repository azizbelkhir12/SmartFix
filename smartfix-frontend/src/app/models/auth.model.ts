export type Role = 'ADMIN' | 'TECHNICIAN' | 'USER';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}