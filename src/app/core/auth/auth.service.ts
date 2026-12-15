import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, finalize, share, tap } from 'rxjs';
import { MeResponse, TokenResponse } from '../../shared/models';
import { ApiClient } from '../http/api-client.service';
import { SessionService } from './session.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiClient);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private refreshing: Observable<TokenResponse> | null = null;

  login(email: string, password: string): Observable<TokenResponse> {
    return this.api.post<TokenResponse>('/auth/login', { email, password });
  }

  me(): Observable<MeResponse> {
    return this.api.get<MeResponse>('/me');
  }

  refreshSession(): Observable<TokenResponse> {
    if (!this.refreshing) {
      this.refreshing = this.api
        .post<TokenResponse>('/auth/refresh', { refreshToken: this.session.refreshToken() })
        .pipe(
          tap(tokens => this.session.rotate(tokens)),
          finalize(() => (this.refreshing = null)),
          share()
        );
    }
    return this.refreshing;
  }

  logout(reason?: string): void {
    this.session.clear();
    void this.router.navigate(['/login'], { queryParams: reason ? { reason } : {} });
  }
}
