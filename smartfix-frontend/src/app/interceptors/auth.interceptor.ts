import {
  HttpInterceptorFn
} from '@angular/common/http';

import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn =
  (request, next) => {

    const authService = inject(AuthService);

    const token = authService.getToken();

    const apiUrl = 'http://localhost:8080/api/';

    const isBackendRequest =
      request.url.startsWith(apiUrl);

    const isAuthRequest =
      request.url === `${apiUrl}auth/login` ||
      request.url === `${apiUrl}auth/register`;

    if (
      !token ||
      !authService.isAuthenticated() ||
      !isBackendRequest ||
      isAuthRequest
    ) {
      return next(request);
    }

    const authenticatedRequest = request.clone({

      setHeaders: {
        Authorization: `Bearer ${token}`
      }

    });

    return next(authenticatedRequest);
  };