import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: false,
  template: `
    <div class="empty">
      <mat-icon>{{ icon }}</mat-icon>
      <h3>{{ title }}</h3>
      @if (message) {
        <p class="muted">{{ message }}</p>
      }
      <div class="actions"><ng-content></ng-content></div>
    </div>
  `,
  styles: [`
    .empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 48px 24px; gap: 8px; }
    mat-icon { font-size: 48px; width: 48px; height: 48px; color: var(--mat-sys-outline); }
    h3 { margin: 8px 0 0; font: var(--mat-sys-title-medium); }
    p { margin: 0; max-width: 480px; }
    .actions { margin-top: 12px; display: flex; gap: 8px; }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input({ required: true }) title = '';
  @Input() message = '';
}
