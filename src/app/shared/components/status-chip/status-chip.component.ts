import { Component, Input } from '@angular/core';

const SUCCESS = new Set(['ACTIVE', 'APPROVED', 'PUBLISHED', 'DONE', 'GREEN', 'CONFIRMED', 'GRANTED', 'SENT', 'DELIVERED', 'READ']);
const WARN = new Set(['PENDING', 'IN_PROGRESS', 'YELLOW', 'RECEIVED', 'WAITING', 'QUEUED', 'DRAFT']);
const DANGER = new Set(['DEAD_LETTER', 'REJECTED', 'BLOCKED', 'RED', 'DISABLED', 'FAILED', 'DECLINED', 'WITHDRAWN', 'ANONYMISED']);

@Component({
  selector: 'app-status-chip',
  standalone: false,
  template: `<span class="chip" [class]="'chip chip--' + tone">{{ status | enumLabel }}</span>`
})
export class StatusChipComponent {
  @Input() status: string | null | undefined = null;

  get tone(): string {
    const s = this.status ?? '';
    if (SUCCESS.has(s)) {
      return 'success';
    }
    if (WARN.has(s)) {
      return 'warn';
    }
    if (DANGER.has(s)) {
      return 'danger';
    }
    return 'neutral';
  }
}
