import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ApiError } from '../../../core/http/api-error';
import { NotifyService } from '../../../core/services/notify.service';
import { applyBackendErrors } from '../../../shared/forms/backend-errors';
import { Clinic, LANGUAGES, TIME_PATTERN } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';

@Component({
  selector: 'app-clinic-overview',
  standalone: false,
  templateUrl: './clinic-overview.component.html',
  styleUrl: './clinic-overview.component.scss'
})
export class ClinicOverviewComponent implements OnInit {
  @Input({ required: true }) clinic!: Clinic;
  @Output() changed = new EventEmitter<void>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly clinics = inject(ClinicsService);
  private readonly notify = inject(NotifyService);

  readonly languages = LANGUAGES;
  readonly saving = signal(false);
  readonly error = signal<ApiError | null>(null);

  readonly form = this.fb.group({
    defaultFollowUpDays: [3, [Validators.required, Validators.min(0), Validators.max(90)]],
    remindersDefaultOn: [true],
    quietFrom: ['21:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    quietTo: ['08:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    morning: ['08:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    afternoon: ['14:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    night: ['21:00', [Validators.required, Validators.pattern(TIME_PATTERN)]],
    defaultLanguage: ['en', Validators.required]
  });

  ngOnInit(): void {
    const s = this.clinic.settings;
    this.form.patchValue({
      defaultFollowUpDays: s?.defaultFollowUpDays ?? 3,
      remindersDefaultOn: s?.remindersDefaultOn ?? true,
      quietFrom: s?.quietHours?.from ?? '21:00',
      quietTo: s?.quietHours?.to ?? '08:00',
      morning: s?.doseTimes?.morning ?? '08:00',
      afternoon: s?.doseTimes?.afternoon ?? '14:00',
      night: s?.doseTimes?.night ?? '21:00',
      defaultLanguage: s?.defaultLanguage ?? this.clinic.defaultLanguage
    });
  }

  get addressLine(): string {
    const a = this.clinic.address;
    const parts = a ? [a.line1, a.line2, a.city, a.state, a.pincode].filter(p => !!p && p.trim()) : [];
    return parts.length ? parts.join(', ') : '—';
  }

  languageLabel(code: string): string {
    return LANGUAGES.find(l => l.code === code)?.label ?? code;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.clinics.updateSettings(this.clinic.id, {
      defaultFollowUpDays: v.defaultFollowUpDays,
      remindersDefaultOn: v.remindersDefaultOn,
      quietHours: { from: v.quietFrom, to: v.quietTo },
      doseTimes: { morning: v.morning, afternoon: v.afternoon, night: v.night },
      defaultLanguage: v.defaultLanguage
    }).subscribe({
      next: res => {
        this.saving.set(false);
        this.notify.success(`Settings saved: follow-up ${res.defaultFollowUpDays} days, reminders ${res.remindersDefaultOn ? 'on' : 'off'}, language ${res.defaultLanguage}`);
        this.changed.emit();
      },
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.form, e);
        this.error.set(e);
        this.saving.set(false);
      }
    });
  }
}
