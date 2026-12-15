import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { ApiError } from '../../../core/http/api-error';
import { NotifyService } from '../../../core/services/notify.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Clinic, User } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';
import { UserFormDialogComponent } from '../user-form-dialog/user-form-dialog.component';

@Component({
  selector: 'app-clinic-users',
  standalone: false,
  templateUrl: './clinic-users.component.html'
})
export class ClinicUsersComponent implements OnInit {
  @Input({ required: true }) clinic!: Clinic;

  private readonly clinics = inject(ClinicsService);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);

  readonly columns = ['name', 'phone', 'role', 'registration', 'status', 'createdAt', 'actions'];
  readonly users = signal<User[]>([]);
  readonly total = signal(0);
  readonly page = signal(0);
  readonly size = signal(20);
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly busyId = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.clinics.listUsers(this.clinic.id, this.page(), this.size()).subscribe({
      next: res => {
        this.users.set(res.items);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }

  onPage(event: PageEvent): void {
    this.page.set(event.pageIndex);
    this.size.set(event.pageSize);
    this.load();
  }

  add(): void {
    this.dialog.open(UserFormDialogComponent, { data: { clinicId: this.clinic.id }, width: '560px' })
      .afterClosed().subscribe((created: User | undefined) => {
        if (created) {
          this.notify.success(`${created.role === 'DOCTOR' ? 'Doctor' : 'Receptionist'} ${created.name} added. They sign in with ${created.phone}.`);
          this.load();
        }
      });
  }

  toggleStatus(user: User): void {
    const disable = user.status === 'ACTIVE';
    const data: ConfirmDialogData = {
      title: disable ? `Deactivate ${user.name}?` : `Reactivate ${user.name}?`,
      message: disable
        ? 'They will no longer be able to sign in to the Doctor app. Their past consults and prescriptions stay intact.'
        : 'They will be able to sign in to the Doctor app again.',
      confirmLabel: disable ? 'Deactivate' : 'Reactivate',
      danger: disable
    };
    this.dialog.open(ConfirmDialogComponent, { data }).afterClosed().subscribe(ok => {
      if (!ok) {
        return;
      }
      this.busyId.set(user.id);
      this.clinics.setUserStatus(user.id, disable ? 'DISABLED' : 'ACTIVE').subscribe({
        next: updated => {
          this.busyId.set(null);
          this.users.update(list => list.map(u => (u.id === updated.id ? updated : u)));
          this.notify.success(`${updated.name} is now ${updated.status.toLowerCase()}.`);
        },
        error: err => {
          this.busyId.set(null);
          const e = ApiError.from(err);
          if (e.isEndpointMissing) {
            this.notify.error(new ApiError(e.status, 'NOT_AVAILABLE', 'PATCH /users/{id} is not implemented on this backend yet.'));
          } else {
            this.notify.error(e);
          }
        }
      });
    });
  }
}
