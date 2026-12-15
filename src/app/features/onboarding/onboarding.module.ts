import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { OnboardWizardComponent } from './onboard-wizard/onboard-wizard.component';
import { OnboardingRoutingModule } from './onboarding-routing.module';

@NgModule({
  declarations: [OnboardWizardComponent],
  imports: [SharedModule, OnboardingRoutingModule]
})
export class OnboardingModule {}
