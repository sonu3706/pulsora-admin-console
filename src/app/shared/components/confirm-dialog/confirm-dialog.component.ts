import { Component, inject } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  typedConfirmation?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: false,
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
      @if (data.typedConfirmation) {
        <p>Type <code class="mono">{{ data.typedConfirmation }}</code> to continue.</p>
        <mat-form-field appearance="outline">
          <mat-label>Confirmation</mat-label>
          <input matInput [formControl]="typed" autocomplete="off" cdkFocusInitial />
        </mat-form-field>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="ref.close(false)">Cancel</button>
      <button mat-flat-button [color]="data.danger ? 'warn' : 'primary'" [disabled]="!canConfirm" (click)="ref.close(true)">
        {{ data.confirmLabel ?? 'Confirm' }}
      </button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialogComponent {
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);
  readonly ref = inject(MatDialogRef<ConfirmDialogComponent>);
  readonly typed = new FormControl('', { nonNullable: true });

  get canConfirm(): boolean {
    return !this.data.typedConfirmation || this.typed.value.trim() === this.data.typedConfirmation;
  }
}
