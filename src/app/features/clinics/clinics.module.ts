import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { ClinicDetailComponent } from './clinic-detail/clinic-detail.component';
import { ClinicHealthComponent } from './clinic-health/clinic-health.component';
import { ClinicListComponent } from './clinic-list/clinic-list.component';
import { ClinicOverviewComponent } from './clinic-overview/clinic-overview.component';
import { ClinicUsersComponent } from './clinic-users/clinic-users.component';
import { ClinicWhatsappComponent } from './clinic-whatsapp/clinic-whatsapp.component';
import { ClinicsRoutingModule } from './clinics-routing.module';
import { UserFormDialogComponent } from './user-form-dialog/user-form-dialog.component';

@NgModule({
  declarations: [
    ClinicListComponent, ClinicDetailComponent, ClinicOverviewComponent, ClinicUsersComponent,
    ClinicWhatsappComponent, ClinicHealthComponent, UserFormDialogComponent
  ],
  imports: [SharedModule, ClinicsRoutingModule]
})
export class ClinicsModule {}
