import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiError } from '../../../core/http/api-error';
import { NotifyService } from '../../../core/services/notify.service';
import { Template, TemplateStatus } from '../../../shared/models';
import { TemplatesService } from '../templates.service';

@Component({
  selector: 'app-template-list',
  standalone: false,
  templateUrl: './template-list.component.html',
  styleUrl: './template-list.component.scss'
})
export class TemplateListComponent implements OnInit {
  private readonly templates = inject(TemplatesService);
  private readonly notify = inject(NotifyService);

  readonly columns = ['clinic', 'name', 'category', 'language', 'status', 'buttons'];
  readonly statuses: TemplateStatus[] = ['APPROVED', 'PENDING', 'REJECTED'];
  readonly loading = signal(false);
  readonly syncing = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly items = signal<Template[]>([]);
  readonly clinicId = signal<string>('ALL');
  readonly language = signal<string>('ALL');
  readonly status = signal<TemplateStatus | 'ALL'>('ALL');
  readonly selected = signal<Template | null>(null);
  readonly syncedAt = signal<Date | null>(null);

  readonly languages = computed(() => [...new Set(this.items().map(t => t.language))].sort());

  readonly clinicOptions = computed(() => {
    const seen = new Map<string, string>();
    for (const t of this.items()) {
      if (t.clinicId && !seen.has(t.clinicId)) {
        seen.set(t.clinicId, t.clinicName ?? t.clinicId);
      }
    }
    return [...seen.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
  });

  readonly scoped = computed(() => this.items().filter(t => this.clinicId() === 'ALL' || t.clinicId === this.clinicId()));

  readonly filtered = computed(() =>
    this.scoped().filter(t => (this.language() === 'ALL' || t.language === this.language()) && (this.status() === 'ALL' || t.status === this.status()))
  );

  readonly counts = computed(() => ({
    approved: this.scoped().filter(t => t.status === 'APPROVED').length,
    pending: this.scoped().filter(t => t.status === 'PENDING').length,
    rejected: this.scoped().filter(t => t.status === 'REJECTED').length
  }));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.templates.list().subscribe({
      next: res => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }

  sync(): void {
    const clinicId = this.clinicId() === 'ALL' ? undefined : this.clinicId();
    this.syncing.set(true);
    this.error.set(null);
    this.templates.sync(clinicId).subscribe({
      next: res => {
        if (clinicId) {
          this.items.set([...this.items().filter(t => t.clinicId !== clinicId), ...res.items]);
        } else {
          this.items.set(res.items);
        }
        this.syncedAt.set(new Date());
        this.syncing.set(false);
        this.notify.success(`Synced ${res.total} template(s) from Meta${clinicId ? ' for this clinic' : ''}.`);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.syncing.set(false);
      }
    });
  }

  toggle(template: Template): void {
    this.selected.set(this.selected() === template ? null : template);
  }
}
