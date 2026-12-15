import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OnboardWizardComponent } from './onboard-wizard/onboard-wizard.component';

const routes: Routes = [{ path: '', component: OnboardWizardComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OnboardingRoutingModule {}
