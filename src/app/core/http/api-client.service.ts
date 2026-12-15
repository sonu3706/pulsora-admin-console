import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ResponsePayload } from '../../shared/models';

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  params?: QueryParams;
  idempotencyKey?: string;
}

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  get<T>(path: string, params?: QueryParams): Observable<T> {
    return this.http.get<ResponsePayload<T>>(this.url(path), { params: this.params(params) }).pipe(map(r => r.data));
  }

  post<T>(path: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    return this.http
      .post<ResponsePayload<T>>(this.url(path), body, { params: this.params(options.params), headers: this.headers(options) })
      .pipe(map(r => r.data));
  }

  put<T>(path: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    return this.http
      .put<ResponsePayload<T>>(this.url(path), body, { params: this.params(options.params), headers: this.headers(options) })
      .pipe(map(r => r.data));
  }

  patch<T>(path: string, body: unknown, options: RequestOptions = {}): Observable<T> {
    return this.http
      .patch<ResponsePayload<T>>(this.url(path), body, { params: this.params(options.params), headers: this.headers(options) })
      .pipe(map(r => r.data));
  }

  private url(path: string): string {
    return `${this.base}${path}`;
  }

  private params(query?: QueryParams): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }

  private headers(options: RequestOptions): HttpHeaders {
    let headers = new HttpHeaders();
    if (options.idempotencyKey) {
      headers = headers.set('Idempotency-Key', options.idempotencyKey);
    }
    return headers;
  }
}
