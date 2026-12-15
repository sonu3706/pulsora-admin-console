import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiError } from '../http/api-error';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  private readonly snack = inject(MatSnackBar);

  success(message: string): void {
    this.snack.open(message, 'OK', { duration: 5000 });
  }

  error(err: unknown): void {
    const e = ApiError.from(err);
    this.snack.open(`${e.code}: ${e.message}`, 'Dismiss', { duration: 8000, panelClass: 'snack-error' });
  }
}
