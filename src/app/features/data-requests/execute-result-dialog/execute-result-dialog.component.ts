import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DataRequestExecuteResponse } from '../../../shared/models';

@Component({
  selector: 'app-execute-result-dialog',
  standalone: false,
  template: `
    <h2 mat-dialog-title>Deletion executed</h2>
    <mat-dialog-content>
      <p>The backend has anonymised the patient and recorded the action under your admin account.</p>
      <dl class="dl">
        <dt>Request ID</dt><dd class="mono">{{ result.id }}</dd>
        <dt>Status</dt><dd><app-status-chip [status]="result.status"></app-status-chip></dd>
        <dt>Executed at</dt><dd>{{ result.executedAt | tzDate }}</dd>
        <dt>Messages deleted</dt><dd>{{ result.deleted.messages }}</dd>
        <dt>Reminder jobs deleted</dt><dd>{{ result.deleted.reminderJobs }}</dd>
        <dt>Consults anonymised</dt><dd>{{ result.anonymised.consults }}</dd>
        <dt>Prescriptions anonymised</dt><dd>{{ result.anonymised.prescriptions }}</dd>
      </dl>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-flat-button mat-dialog-close>Done</button>
    </mat-dialog-actions>
  `
})
export class ExecuteResultDialogComponent {
  readonly result = inject<DataRequestExecuteResponse>(MAT_DIALOG_DATA);
}
