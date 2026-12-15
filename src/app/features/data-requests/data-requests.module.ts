import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { CreateDataRequestDialogComponent } from './create-data-request-dialog/create-data-request-dialog.component';
import { DataRequestListComponent } from './data-request-list/data-request-list.component';
import { DataRequestsRoutingModule } from './data-requests-routing.module';
import { ExecuteResultDialogComponent } from './execute-result-dialog/execute-result-dialog.component';

@NgModule({
  declarations: [DataRequestListComponent, CreateDataRequestDialogComponent, ExecuteResultDialogComponent],
  imports: [SharedModule, DataRequestsRoutingModule]
})
export class DataRequestsModule {}
