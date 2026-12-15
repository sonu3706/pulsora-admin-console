import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import { ItemsResponse, OutboxEvent, OutboxStatus } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly api = inject(ApiClient);

  list(status: OutboxStatus | null, page: number, size: number): Observable<ItemsResponse<OutboxEvent>> {
    return this.api.get<ItemsResponse<OutboxEvent>>('/admin/events', { status, page, size });
  }

  retry(eventId: string): Observable<OutboxEvent> {
    return this.api.post<OutboxEvent>(`/admin/events/${eventId}/retry`, {});
  }
}
