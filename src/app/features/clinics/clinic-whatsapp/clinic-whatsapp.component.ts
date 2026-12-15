import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ApiError } from '../../../core/http/api-error';
import { NotifyService } from '../../../core/services/notify.service';
import { applyBackendErrors } from '../../../shared/forms/backend-errors';
import { Clinic, E164_PATTERN, Template, WhatsappNumber } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';

@Component({
  selector: 'app-clinic-whatsapp',
  standalone: false,
  templateUrl: './clinic-whatsapp.component.html',
  styleUrl: './clinic-whatsapp.component.scss'
})
export class ClinicWhatsappComponent implements OnInit {
  @Input({ required: true }) clinic!: Clinic;
  @Output() changed = new EventEmitter<void>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly clinics = inject(ClinicsService);
  private readonly notify = inject(NotifyService);

  readonly columns = ['name', 'category', 'language', 'status'];
  readonly linking = signal(false);
  readonly syncing = signal(false);
  readonly loadingTemplates = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly templatesError = signal<ApiError | null>(null);
  readonly linked = signal<WhatsappNumber | null>(null);
  readonly templates = signal<Template[]>([]);

  readonly form = this.fb.group({
    phoneNumberId: ['', Validators.required],
    wabaId: ['', Validators.required],
    displayName: ['', Validators.required],
    displayPhone: ['', [Validators.required, Validators.pattern(E164_PATTERN)]]
  });

  ngOnInit(): void {
    this.form.controls.displayName.setValue(this.clinic.name);
    if (this.clinic.whatsappNumber) {
      this.loadTemplates();
    }
  }

  get pendingCount(): number {
    return this.templates().filter(t => t.status === 'PENDING').length;
  }

  get rejectedCount(): number {
    return this.templates().filter(t => t.status === 'REJECTED').length;
  }

  loadTemplates(): void {
    this.loadingTemplates.set(true);
    this.templatesError.set(null);
    this.clinics.templates(this.clinic.id).subscribe({
      next: res => {
        this.templates.set(res.items);
        this.loadingTemplates.set(false);
      },
      error: err => {
        this.templatesError.set(ApiError.from(err));
        this.loadingTemplates.set(false);
      }
    });
  }

  link(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.linking.set(true);
    this.error.set(null);
    this.clinics.linkWhatsapp(this.clinic.id, this.form.getRawValue()).subscribe({
      next: res => {
        this.linked.set(res);
        this.linking.set(false);
        this.notify.success(`WhatsApp number ${res.displayPhone} linked with status ${res.status}.`);
        this.changed.emit();
        this.sync();
      },
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.form, e);
        this.error.set(e);
        this.linking.set(false);
      }
    });
  }

  sync(): void {
    this.syncing.set(true);
    this.templatesError.set(null);
    this.clinics.syncTemplates(this.clinic.id).subscribe({
      next: res => {
        this.templates.set(res.items);
        this.syncing.set(false);
        this.notify.success(`Synced ${res.total} template(s) from Meta.`);
      },
      error: err => {
        this.templatesError.set(ApiError.from(err));
        this.syncing.set(false);
      }
    });
  }
}
