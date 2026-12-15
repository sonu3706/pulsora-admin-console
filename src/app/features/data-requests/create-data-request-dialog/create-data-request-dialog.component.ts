import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ApiError } from '../../../core/http/api-error';
import { applyBackendErrors } from '../../../shared/forms/backend-errors';
import { DATA_REQUEST_TYPES, DataRequestType, REQUESTED_VIA, RequestedVia, UUID_PATTERN } from '../../../shared/models';
import { DataRequestsService } from '../data-requests.service';

@Component({
  selector: 'app-create-data-request-dialog',
  standalone: false,
  templateUrl: './create-data-request-dialog.component.html'
})
export class CreateDataRequestDialogComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly requests = inject(DataRequestsService);
  private readonly ref = inject(MatDialogRef<CreateDataRequestDialogComponent>);

  readonly types = DATA_REQUEST_TYPES;
  readonly channels = REQUESTED_VIA;
  readonly saving = signal(false);
  readonly error = signal<ApiError | null>(null);

  readonly form = this.fb.group({
    patientId: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    type: ['DELETE' as DataRequestType, Validators.required],
    requestedVia: ['CLINIC' as RequestedVia, Validators.required],
    note: ['']
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.error.set(null);
    this.requests.create({ patientId: v.patientId.trim(), type: v.type, requestedVia: v.requestedVia, note: v.note.trim() || null }).subscribe({
      next: created => this.ref.close(created),
      error: err => {
        const e = ApiError.from(err);
        applyBackendErrors(this.form, e);
        if (e.code === 'PATIENT_NOT_FOUND') {
          this.form.controls.patientId.setErrors({ backend: 'No patient with this ID' });
        }
        this.error.set(e);
        this.saving.set(false);
      }
    });
  }
}
