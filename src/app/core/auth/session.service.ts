import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { TokenResponse, UserBrief } from '../../shared/models';

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user: UserBrief;
  loginAt: number;
}

const KEY = 'pulsora.admin.session';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly session = signal<StoredSession | null>(this.read());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly accessToken = computed(() => this.session()?.accessToken ?? null);
  readonly refreshToken = computed(() => this.session()?.refreshToken ?? null);
  readonly isAdmin = computed(() => this.session()?.user?.role === 'ADMIN');

  isActive(): boolean {
    const s = this.session();
    if (!s) {
      return false;
    }
    const maxAge = environment.sessionHours * 60 * 60 * 1000;
    return Date.now() - s.loginAt < maxAge;
  }

  start(tokens: TokenResponse): void {
    this.write({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: tokens.user, loginAt: Date.now() });
  }

  rotate(tokens: TokenResponse): void {
    const current = this.session();
    if (!current) {
      return;
    }
    this.write({ ...current, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: tokens.user ?? current.user });
  }

  clear(): void {
    sessionStorage.removeItem(KEY);
    this.session.set(null);
  }

  private write(s: StoredSession): void {
    sessionStorage.setItem(KEY, JSON.stringify(s));
    this.session.set(s);
  }

  private read(): StoredSession | null {
    try {
      const raw = sessionStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as StoredSession) : null;
    } catch {
      return null;
    }
  }
}
