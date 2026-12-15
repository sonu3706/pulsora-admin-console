import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { ApiError } from '../../../core/http/api-error';
import { Clinic, ClinicHealth } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';

type Tone = 'ok' | 'warn' | 'bad';

interface Metric {
  label: string;
  value: string;
  tone: Tone;
  hint?: string;
}

@Component({
  selector: 'app-clinic-health',
  standalone: false,
  templateUrl: './clinic-health.component.html',
  styleUrl: './clinic-health.component.scss'
})
export class ClinicHealthComponent implements OnInit {
  @Input({ required: true }) clinic!: Clinic;

  private readonly clinics = inject(ClinicsService);

  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly health = signal<ClinicHealth | null>(null);
  readonly fetchedAt = signal<Date | null>(null);
  readonly metrics = signal<Metric[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.clinics.health(this.clinic.id).subscribe({
      next: h => {
        this.health.set(h);
        this.fetchedAt.set(new Date());
        this.metrics.set(this.build(h));
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }

  get isStale(): boolean {
    const at = this.fetchedAt();
    return !!at && Date.now() - at.getTime() > 5 * 60 * 1000;
  }

  private build(h: ClinicHealth): Metric[] {
    const d = h.last7Days;
    return [
      { label: 'Consults', value: String(d.consults), tone: 'ok' },
      { label: 'Prescriptions approved', value: String(d.prescriptionsApproved), tone: 'ok' },
      { label: 'Rx delivered', value: pct(d.rxDeliveredPct), tone: below(d.rxDeliveredPct, 90, 75), hint: 'Target ≥ 90%' },
      { label: 'WhatsApp opt-in', value: pct(d.optInPct), tone: below(d.optInPct, 50, 30), hint: 'Target ≥ 50%' },
      { label: 'Reminders taken', value: pct(d.remindersTakenPct), tone: 'ok' },
      { label: 'Check-ins answered', value: pct(d.checkInAnsweredPct), tone: 'ok' },
      { label: 'Inbox open', value: String(d.inboxOpen), tone: d.inboxOpen > 10 ? 'warn' : 'ok' },
      { label: 'Dead-letter events', value: String(d.deadLetterEvents), tone: d.deadLetterEvents > 0 ? 'bad' : 'ok', hint: 'Must be 0' }
    ];
  }
}

function pct(v: number): string {
  return `${Math.round(v)}%`;
}

function below(v: number, warn: number, bad: number): Tone {
  if (v < bad) {
    return 'bad';
  }
  if (v < warn) {
    return 'warn';
  }
  return 'ok';
}
