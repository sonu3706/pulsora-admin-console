import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ApiError } from '../../../core/http/api-error';
import { NavBadgesService, isDueSoon, isOverdue } from '../../../core/services/nav-badges.service';
import { NotifyService } from '../../../core/services/notify.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { DataRequest, DataRequestStatus } from '../../../shared/models';
import { CreateDataRequestDialogComponent } from '../create-data-request-dialog/create-data-request-dialog.component';
import { DataRequestsService } from '../data-requests.service';
import { ExecuteResultDialogComponent } from '../execute-result-dialog/execute-result-dialog.component';

@Component({
  selector: 'app-data-request-list',
  standalone: false,
  templateUrl: './data-request-list.component.html',
  styleUrl: './data-request-list.component.scss'
})
export class DataRequestListComponent implements OnInit {
  private readonly requests = inject(DataRequestsService);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);
  private readonly badges = inject(NavBadgesService);

  readonly columns = ['dueBy', 'patientId', 'type', 'status', 'createdAt', 'actions'];
  readonly statuses: DataRequestStatus[] = ['RECEIVED', 'IN_PROGRESS', 'DONE', 'REJECTED'];
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly items = signal<DataRequest[]>([]);
  readonly statusFilter = signal<DataRequestStatus | 'OPEN' | 'ALL'>('OPEN');
  readonly executingId = signal<string | null>(null);
  readonly isOverdue = isOverdue;
  readonly isDueSoon = isDueSoon;

  readonly filtered = computed(() => {
    const f = this.statusFilter();
    const list = this.items().filter(r => f === 'ALL' || (f === 'OPEN' ? r.status !== 'DONE' && r.status !== 'REJECTED' : r.status === f));
    return [...list].sort((a, b) => a.dueBy.localeCompare(b.dueBy));
  });

  readonly overdueCount = computed(() => this.items().filter(isOverdue).length);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.requests.list().subscribe({
      next: res => {
        this.items.set(res.items);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }

  create(): void {
    this.dialog.open(CreateDataRequestDialogComponent, { width: '520px' }).afterClosed().subscribe((created: DataRequest | undefined) => {
      if (created) {
        this.notify.success(`${created.type} request recorded. Due by ${created.dueBy}.`);
        this.load();
        this.badges.refresh();
      }
    });
  }

  execute(request: DataRequest): void {
    const first: ConfirmDialogData = {
      title: 'Execute deletion request',
      message: 'This anonymises the patient, withdraws every consent, and deletes their messages and reminder jobs. It cannot be undone.',
      confirmLabel: 'Continue',
      danger: true,
      typedConfirmation: `DELETE ${request.patientId}`
    };
    this.dialog.open(ConfirmDialogComponent, { data: first, width: '560px' }).afterClosed().subscribe(ok => {
      if (!ok) {
        return;
      }
      const second: ConfirmDialogData = {
        title: 'Last check',
        message: `Execute the deletion for patient ${request.patientId} now? There is no undo and the audit log will record your admin account.`,
        confirmLabel: 'Execute deletion',
        danger: true
      };
      this.dialog.open(ConfirmDialogComponent, { data: second }).afterClosed().subscribe(confirmed => {
        if (confirmed) {
          this.run(request);
        }
      });
    });
  }

  private run(request: DataRequest): void {
    this.executingId.set(request.id);
    this.requests.execute(request.id).subscribe({
      next: result => {
        this.executingId.set(null);
        this.dialog.open(ExecuteResultDialogComponent, { data: result, width: '520px' });
        this.load();
        this.badges.refresh();
      },
      error: err => {
        this.executingId.set(null);
        this.notify.error(err);
      }
    });
  }
}
