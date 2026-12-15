import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ApiError } from '../../../core/http/api-error';
import { applyBackendErrors } from '../../../shared/forms/backend-errors';
import { E164_PATTERN, LANGUAGES, ROLES, Role, UserRequest } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';

@Component({
  selector: 'app-user-form-dialog',
  standalone: false,
  templateUrl: './user-form-dialog.component.html'
})
export class UserFormDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly clinics = inject(ClinicsService);
  private readonly ref = inject(MatDialogRef<UserFormDialogComponent>);
  private readonly data = inject<{ clinicId: string }>(MAT_DIALOG_DATA);
  private readonly idempotencyKey = crypto.randomUUID();

  readonly roles: Role[] = ROLES.filter(r => r !== 'ADMIN');
  readonly languages = LANGUAGES;
  readonly saving = signal(false);
  readonly error = signal<ApiError | null>(null);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(E164_PATTERN)]],
    role: ['DOCTOR' as Role, Validators.required],
    registrationNumber: [''],
    hprId: [''],
    qualification: [''],
    speciality: [''],
    preferredLanguage: ['en']
  });

  get isDoctor(): boolean {
    return this.form.controls.role.value === 'DOCTOR';
  }

  normalizePhone(): void {
    const raw = this.form.controls.phone.value.replace(/[\s-]/g, '');
    if (/^\d{10}$/.test(raw)) {
      this.form.controls.phone.setValue('+91' + raw);
    }
  }

  submit(): void {
    this.normalizePhone();
    if (this.isDoctor && !this.form.controls.registrationNumber.value.trim()) {
      this.form.controls.registrationNumber.setErrors({ required: true });
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const request: UserRequest = {
      name: v.name.trim(),
      phone: v.phone,
      role: v.role,
      registrationNumber: v.registrationNumber.trim() || null,
      hprId: v.hprId.trim() || null,
      qualification: v.qualification.trim() || null,
      speciality: v.speciality.trim() || null,
      preferredLanguage: v.preferredLanguage || null
    };
    this.saving.set(true);
    this.error.set(null);
    this.clinics.createUser(this.data.clinicId, request, this.idempotencyKey).subscribe({
      next: user => this.ref.close(user),
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.form, e);
        if (e.code === 'PHONE_ALREADY_REGISTERED') {
          this.form.controls.phone.setErrors({ backend: 'This phone is already registered to another user' });
        }
        this.error.set(e);
        this.saving.set(false);
      }
    });
  }
}
