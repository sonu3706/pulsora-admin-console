import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { ApiError } from '../../../core/http/api-error';
import { NavBadgesService } from '../../../core/services/nav-badges.service';
import { NotifyService } from '../../../core/services/notify.service';
import { OUTBOX_STATUSES, OutboxEvent, OutboxStatus } from '../../../shared/models';
import { EventsService } from '../events.service';

@Component({
  selector: 'app-event-list',
  standalone: false,
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.scss'
})
export class EventListComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly events = inject(EventsService);
  private readonly notify = inject(NotifyService);
  private readonly badges = inject(NavBadgesService);

  readonly statuses = OUTBOX_STATUSES;
  readonly columns = ['createdAt', 'type', 'aggregateId', 'clinicId', 'status', 'attempts', 'lastError', 'actions'];
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly items = signal<OutboxEvent[]>([]);
  readonly total = signal(0);
  readonly page = signal(0);
  readonly size = signal(50);
  readonly status = signal<OutboxStatus | null>(null);
  readonly selected = signal<OutboxEvent | null>(null);
  readonly retryingId = signal<string | null>(null);
  readonly retryResult = signal<OutboxEvent | null>(null);
  readonly localFilter = signal({ type: '', clinicId: '', from: '', to: '' });

  readonly filters = this.fb.group({ type: [''], clinicId: [''], from: [''], to: [''] });

  readonly filtered = computed(() => {
    const f = this.localFilter();
    const type = f.type.trim().toLowerCase();
    const clinic = f.clinicId.trim().toLowerCase();
    const from = f.from ? new Date(f.from).getTime() : null;
    const to = f.to ? new Date(f.to).getTime() + 86_400_000 : null;
    return this.items().filter(e => {
      const created = new Date(e.createdAt).getTime();
      return (!type || e.type.toLowerCase().includes(type))
        && (!clinic || (e.clinicId ?? '').toLowerCase().includes(clinic))
        && (from === null || created >= from)
        && (to === null || created < to);
    });
  });

  ngOnInit(): void {
    this.filters.valueChanges.subscribe(v =>
      this.localFilter.set({ type: v.type ?? '', clinicId: v.clinicId ?? '', from: v.from ?? '', to: v.to ?? '' })
    );
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.events.list(this.status(), this.page(), this.size()).subscribe({
      next: res => {
        this.items.set(res.items);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }

  setStatus(status: OutboxStatus | null): void {
    this.status.set(status);
    this.page.set(0);
    this.load();
  }

  onPage(event: PageEvent): void {
    this.page.set(event.pageIndex);
    this.size.set(event.pageSize);
    this.load();
  }

  select(event: OutboxEvent | null): void {
    this.selected.set(event);
    this.retryResult.set(null);
  }

  retry(event: OutboxEvent, ev?: Event): void {
    ev?.stopPropagation();
    this.retryingId.set(event.id);
    this.events.retry(event.id).subscribe({
      next: updated => {
        this.retryingId.set(null);
        this.items.update(list => list.map(e => (e.id === updated.id ? updated : e)));
        if (this.selected()?.id === updated.id) {
          this.selected.set(updated);
          this.retryResult.set(updated);
        }
        this.notify.success(`Event re-queued: now ${updated.status} with ${updated.attempts} attempts.`);
        this.badges.refresh();
      },
      error: err => {
        this.retryingId.set(null);
        this.notify.error(err);
      }
    });
  }
}
