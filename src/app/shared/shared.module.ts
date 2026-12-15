import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuditNoticeComponent } from './components/audit-notice/audit-notice.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { ErrorBannerComponent } from './components/error-banner/error-banner.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { StatusChipComponent } from './components/status-chip/status-chip.component';
import { MaterialModule } from './material.module';
import { EnumLabelPipe } from './pipes/enum-label.pipe';
import { FieldErrorPipe } from './pipes/field-error.pipe';
import { RedactPipe } from './pipes/redact.pipe';
import { TzDatePipe } from './pipes/tz-date.pipe';

const DECLARATIONS = [
  PageHeaderComponent, StatusChipComponent, EmptyStateComponent, ConfirmDialogComponent,
  AuditNoticeComponent, ErrorBannerComponent, EnumLabelPipe, RedactPipe, TzDatePipe, FieldErrorPipe
];

@NgModule({
  declarations: DECLARATIONS,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, MaterialModule],
  exports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, MaterialModule, ...DECLARATIONS]
})
export class SharedModule {}
