import { Component, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatStepper } from '@angular/material/stepper';
import { Subscription, debounceTime, merge } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiError } from '../../../core/http/api-error';
import { NotifyService } from '../../../core/services/notify.service';
import { applyBackendErrors } from '../../../shared/forms/backend-errors';
import { E164_PATTERN, LANGUAGES, SLUG_PATTERN, Template } from '../../../shared/models';
import { ClinicsService } from '../../clinics/clinics.service';
import { OnboardingDraft, OnboardingDraftService } from '../onboarding-draft.service';

@Component({
  selector: 'app-onboard-wizard',
  standalone: false,
  templateUrl: './onboard-wizard.component.html',
  styleUrl: './onboard-wizard.component.scss'
})
export class OnboardWizardComponent implements OnInit, OnDestroy {
  @ViewChild('stepper') stepper?: MatStepper;

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly clinics = inject(ClinicsService);
  private readonly drafts = inject(OnboardingDraftService);
  private readonly notify = inject(NotifyService);
  private autosave?: Subscription;
  private slugEdited = false;

  readonly languages = LANGUAGES;
  readonly timezones = [...new Set(['Asia/Kolkata', ...Intl.supportedValuesOf('timeZone')])].sort();
  readonly templateColumns = ['name', 'language', 'status'];
  readonly draft = signal<OnboardingDraft>(this.drafts.empty());
  readonly busy = signal(false);
  readonly clinicError = signal<ApiError | null>(null);
  readonly doctorError = signal<ApiError | null>(null);
  readonly whatsappError = signal<ApiError | null>(null);
  readonly templatesError = signal<ApiError | null>(null);
  readonly copied = signal(false);

  readonly clinicForm = this.fb.group({
    name: ['', Validators.required],
    slug: ['', [Validators.required, Validators.pattern(SLUG_PATTERN)]],
    timezone: ['Asia/Kolkata', Validators.required],
    defaultLanguage: ['en', Validators.required],
    supportedLanguages: [['en'] as string[], Validators.required],
    line1: [''],
    line2: [''],
    city: [''],
    state: [''],
    pincode: [''],
    contactPhone: ['', Validators.pattern(E164_PATTERN)],
    hfrId: ['']
  });

  readonly doctorForm = this.fb.group({
    name: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(E164_PATTERN)]],
    registrationNumber: ['', Validators.required],
    hprId: [''],
    qualification: [''],
    speciality: [''],
    preferredLanguage: ['en']
  });

  readonly whatsappForm = this.fb.group({
    phoneNumberId: ['', Validators.required],
    wabaId: ['', Validators.required],
    displayName: ['', Validators.required],
    displayPhone: ['', [Validators.required, Validators.pattern(E164_PATTERN)]]
  });

  ngOnInit(): void {
    const draft = this.drafts.load();
    this.draft.set(draft);
    this.clinicForm.patchValue(draft.clinicForm);
    this.doctorForm.patchValue(draft.doctorForm);
    this.whatsappForm.patchValue(draft.whatsappForm);
    this.slugEdited = !!draft.clinicForm['slug'];
    this.autosave = merge(this.clinicForm.valueChanges, this.doctorForm.valueChanges, this.whatsappForm.valueChanges)
      .pipe(debounceTime(300))
      .subscribe(() => this.persist());
  }

  ngOnDestroy(): void {
    this.autosave?.unsubscribe();
  }

  get templates(): Template[] {
    return this.draft().templates ?? [];
  }

  get pendingTemplates(): number {
    return this.templates.filter(t => t.status === 'PENDING').length;
  }

  get rejectedTemplates(): number {
    return this.templates.filter(t => t.status === 'REJECTED').length;
  }

  get setupMessage(): string {
    const d = this.draft();
    return `Welcome to Pulsora, ${d.doctor?.name ?? 'Doctor'}. Install the Pulsora Doctor app from ${environment.playStoreUrl} and sign in with ${d.doctor?.phone ?? 'your registered phone'}. Your clinic "${d.clinic?.name ?? ''}" is ready.`;
  }

  onNameChange(): void {
    if (!this.slugEdited) {
      const slug = this.clinicForm.controls.name.value.toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      this.clinicForm.controls.slug.setValue(slug);
    }
  }

  onSlugEdit(): void {
    this.slugEdited = true;
  }

  normalizePhone(control: { value: string; setValue: (v: string) => void }): void {
    const raw = control.value.replace(/[\s-]/g, '');
    if (/^\d{10}$/.test(raw)) {
      control.setValue('+91' + raw);
    }
  }

  onStepChange(index: number): void {
    this.draft.update(d => ({ ...d, step: index }));
    this.persist();
  }

  createClinic(): void {
    this.normalizePhone(this.clinicForm.controls.contactPhone);
    const v = this.clinicForm.getRawValue();
    if (!v.supportedLanguages.includes(v.defaultLanguage)) {
      this.clinicForm.controls.defaultLanguage.setErrors({ backend: 'Default language must be one of the supported languages' });
    }
    if (this.clinicForm.invalid) {
      this.clinicForm.markAllAsTouched();
      return;
    }
    const hasAddress = !!(v.line1 || v.city || v.state || v.pincode);
    this.busy.set(true);
    this.clinicError.set(null);
    this.clinics.create({
      name: v.name.trim(),
      slug: v.slug,
      timezone: v.timezone,
      defaultLanguage: v.defaultLanguage,
      supportedLanguages: v.supportedLanguages,
      address: hasAddress ? { line1: v.line1 || null, line2: v.line2 || null, city: v.city || null, state: v.state || null, pincode: v.pincode || null } : null,
      contactPhone: v.contactPhone || null,
      hfrId: v.hfrId.trim() || null
    }, this.draft().clinicKey).subscribe({
      next: clinic => {
        this.draft.update(d => ({ ...d, clinic }));
        this.whatsappForm.controls.displayName.setValue(clinic.name);
        this.busy.set(false);
        this.notify.success(`Clinic "${clinic.name}" created (${clinic.slug}).`);
        this.advance();
      },
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.clinicForm, e);
        if (e.code === 'SLUG_TAKEN') {
          this.clinicForm.controls.slug.setErrors({ backend: 'This slug is already taken' });
        }
        this.clinicError.set(e);
        this.busy.set(false);
      }
    });
  }

  createDoctor(): void {
    const clinic = this.draft().clinic;
    if (!clinic) {
      return;
    }
    this.normalizePhone(this.doctorForm.controls.phone);
    if (this.doctorForm.invalid) {
      this.doctorForm.markAllAsTouched();
      return;
    }
    const v = this.doctorForm.getRawValue();
    this.busy.set(true);
    this.doctorError.set(null);
    this.clinics.createUser(clinic.id, {
      name: v.name.trim(),
      phone: v.phone,
      role: 'DOCTOR',
      registrationNumber: v.registrationNumber.trim(),
      hprId: v.hprId.trim() || null,
      qualification: v.qualification.trim() || null,
      speciality: v.speciality.trim() || null,
      preferredLanguage: v.preferredLanguage || null
    }, this.draft().doctorKey).subscribe({
      next: doctor => {
        this.draft.update(d => ({ ...d, doctor }));
        this.busy.set(false);
        this.notify.success(`Doctor ${doctor.name} added. Login phone ${doctor.phone}.`);
        this.advance();
      },
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.doctorForm, e);
        if (e.code === 'PHONE_ALREADY_REGISTERED') {
          this.doctorForm.controls.phone.setErrors({ backend: 'This phone is already registered to another user' });
        }
        this.doctorError.set(e);
        this.busy.set(false);
      }
    });
  }

  linkWhatsapp(): void {
    const clinic = this.draft().clinic;
    if (!clinic) {
      return;
    }
    if (this.whatsappForm.invalid) {
      this.whatsappForm.markAllAsTouched();
      return;
    }
    this.busy.set(true);
    this.whatsappError.set(null);
    this.clinics.linkWhatsapp(clinic.id, this.whatsappForm.getRawValue()).subscribe({
      next: whatsapp => {
        this.draft.update(d => ({ ...d, whatsapp }));
        this.notify.success(`WhatsApp number ${whatsapp.displayPhone} linked (${whatsapp.status}).`);
        this.syncTemplates();
      },
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.whatsappForm, e);
        if (e.code === 'NUMBER_ALREADY_LINKED') {
          this.whatsappForm.controls.phoneNumberId.setErrors({ backend: 'This number is already linked to a clinic' });
        }
        this.whatsappError.set(e);
        this.busy.set(false);
      }
    });
  }

  syncTemplates(): void {
    const clinic = this.draft().clinic;
    if (!clinic) {
      return;
    }
    this.busy.set(true);
    this.templatesError.set(null);
    this.clinics.syncTemplates(clinic.id).subscribe({
      next: res => {
        this.draft.update(d => ({ ...d, templates: res.items }));
        this.busy.set(false);
        this.persist();
      },
      error: err => {
        this.templatesError.set(ApiError.from(err));
        this.busy.set(false);
        this.persist();
      }
    });
  }

  skip(): void {
    this.advance();
  }

  copySetupMessage(): void {
    void navigator.clipboard.writeText(this.setupMessage).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2500);
    });
  }

  finish(): void {
    this.drafts.clear();
  }

  startAnother(): void {
    this.drafts.clear();
    this.draft.set(this.drafts.empty());
    this.clinicForm.reset();
    this.doctorForm.reset();
    this.whatsappForm.reset();
    this.slugEdited = false;
    this.stepper?.reset();
  }

  private advance(): void {
    this.persist();
    setTimeout(() => this.stepper?.next());
  }

  private persist(): void {
    this.drafts.save({
      ...this.draft(),
      clinicForm: this.clinicForm.getRawValue(),
      doctorForm: this.doctorForm.getRawValue(),
      whatsappForm: this.whatsappForm.getRawValue()
    });
  }
}
