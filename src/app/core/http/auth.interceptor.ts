import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { SessionService } from '../auth/session.service';

const PUBLIC = ['/auth/login', '/auth/refresh'];

function withBearer(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const auth = inject(AuthService);
  if (PUBLIC.some(p => req.url.includes(p))) {
    return next(req);
  }
  return next(withBearer(req, session.accessToken())).pipe(
    catchError(err => {
      if (!(err instanceof HttpErrorResponse) || err.status !== 401 || !session.refreshToken()) {
        return throwError(() => err);
      }
      return auth.refreshSession().pipe(
        switchMap(() => next(withBearer(req, session.accessToken()))),
        catchError(refreshErr => {
          auth.logout('Your session has expired. Please sign in again.');
          return throwError(() => refreshErr);
        })
      );
    })
  );
};
