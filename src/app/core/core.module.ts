import { NgModule, Optional, SkipSelf, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { SharedModule } from '../shared/shared.module';
import { EnvBannerComponent } from './layout/env-banner.component';
import { ShellComponent } from './layout/shell.component';

@NgModule({
  declarations: [ShellComponent, EnvBannerComponent],
  imports: [SharedModule],
  exports: [ShellComponent]
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parent: CoreModule | null) {
    if (parent) {
      throw new Error('CoreModule is already loaded. Import it in AppModule only.');
    }
    inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-outlined');
  }
}
