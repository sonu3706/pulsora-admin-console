import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataRequestListComponent } from './data-request-list/data-request-list.component';

const routes: Routes = [{ path: '', component: DataRequestListComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataRequestsRoutingModule {}
