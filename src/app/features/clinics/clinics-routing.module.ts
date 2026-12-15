import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClinicDetailComponent } from './clinic-detail/clinic-detail.component';
import { ClinicListComponent } from './clinic-list/clinic-list.component';

const routes: Routes = [
  { path: '', component: ClinicListComponent },
  { path: ':clinicId', component: ClinicDetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClinicsRoutingModule {}
