import { Injectable, inject, signal } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { DataRequest, ItemsResponse, OutboxEvent } from '../../shared/models';
import { ApiClient } from '../http/api-client.service';

const DUE_SOON_DAYS = 3;

@Injectable({ providedIn: 'root' })
export class NavBadgesService {
  private readonly api = inject(ApiClient);
  readonly deadLetters = signal(0);
  readonly dueSoon = signal(0);

  refresh(): void {
    forkJoin({
      events: this.api.get<ItemsResponse<OutboxEvent>>('/admin/events', { status: 'DEAD_LETTER', page: 0, size: 1 })
        .pipe(catchError(() => of(null))),
      requests: this.api.get<ItemsResponse<DataRequest>>('/admin/data-requests').pipe(catchError(() => of(null)))
    }).subscribe(({ events, requests }) => {
      if (events) {
        this.deadLetters.set(events.total);
      }
      if (requests) {
        this.dueSoon.set(requests.items.filter(r => isDueSoon(r)).length);
      }
    });
  }
}

export function isDueSoon(request: DataRequest): boolean {
  if (request.status === 'DONE' || request.status === 'REJECTED') {
    return false;
  }
  const limit = new Date();
  limit.setDate(limit.getDate() + DUE_SOON_DAYS);
  return new Date(request.dueBy) <= limit;
}

export function isOverdue(request: DataRequest): boolean {
  if (request.status === 'DONE' || request.status === 'REJECTED') {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(request.dueBy) < today;
}
