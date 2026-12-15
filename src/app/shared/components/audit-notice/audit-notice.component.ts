import { Component } from '@angular/core';

@Component({
  selector: 'app-audit-notice',
  standalone: false,
  template: `
    <div class="notice">
      <mat-icon>visibility</mat-icon>
      <span>This view contains patient data and is logged against your admin account.</span>
    </div>
  `,
  styles: [`
    .notice { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 8px;
      background: var(--mat-sys-surface-container); color: var(--mat-sys-on-surface-variant); font: var(--mat-sys-label-medium); margin-bottom: 16px; }
    mat-icon { font-size: 18px; width: 18px; height: 18px; }
  `]
})
export class AuditNoticeComponent {}
