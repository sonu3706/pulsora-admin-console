import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ApiError } from '../../../core/http/api-error';

@Component({
  selector: 'app-error-banner',
  standalone: false,
  template: `
    @if (error) {
      <div class="banner">
        <mat-icon>error</mat-icon>
        <div class="text">
          <strong>{{ error.code | enumLabel }}</strong>
          <span>{{ error.message }}</span>
          @for (f of error.fields; track f.field) {
            <span class="field">{{ f.field }}: {{ f.issue }}</span>
          }
        </div>
        @if (retry.observed) {
          <button mat-stroked-button (click)="retry.emit()">Retry</button>
        }
      </div>
    }
  `,
  styles: [`
    .banner { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px;
      background: #fde4e4; color: #8a1c1c; border: 1px solid #f2b1b1; }
    .text { display: flex; flex-direction: column; gap: 2px; flex: 1; }
    .field { font: var(--mat-sys-body-small); }
  `]
})
export class ErrorBannerComponent {
  @Input() error: ApiError | null = null;
  @Output() retry = new EventEmitter<void>();
}
