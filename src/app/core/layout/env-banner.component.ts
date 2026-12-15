import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-env-banner',
  standalone: false,
  template: `<div class="banner" [class.prod]="prod">{{ label }}</div>`,
  styles: [`
    .banner { text-align: center; font: var(--mat-sys-label-medium); letter-spacing: 0.08em; padding: 3px 0;
      background: #f5b400; color: #3a2a00; }
    .banner.prod { background: #b3261e; color: #fff; }
  `]
})
export class EnvBannerComponent {
  readonly prod = environment.production;
  readonly label = environment.production
    ? 'PRODUCTION · real clinics and patients'
    : `${environment.name.toUpperCase()} · ${environment.apiBaseUrl}`;
}
