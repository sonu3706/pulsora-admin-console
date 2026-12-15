import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from './session.service';

export const adminGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  if (session.isActive() && session.isAdmin()) {
    return true;
  }
  const reason = session.user() ? 'Your 8-hour session has ended. Please sign in again.' : null;
  session.clear();
  return router.createUrlTree(['/login'], { queryParams: reason ? { reason } : {} });
};

export const guestGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);
  return session.isActive() && session.isAdmin() ? router.createUrlTree(['/clinics']) : true;
};
