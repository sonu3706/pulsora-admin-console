import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { adminGuard, guestGuard } from './core/auth/admin.guard';
import { ShellComponent } from './core/layout/shell.component';

const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'clinics', pathMatch: 'full' },
      { path: 'clinics', loadChildren: () => import('./features/clinics/clinics.module').then(m => m.ClinicsModule) },
      { path: 'onboarding', loadChildren: () => import('./features/onboarding/onboarding.module').then(m => m.OnboardingModule) },
      { path: 'events', loadChildren: () => import('./features/events/events.module').then(m => m.EventsModule) },
      { path: 'data-requests', loadChildren: () => import('./features/data-requests/data-requests.module').then(m => m.DataRequestsModule) },
      { path: 'templates', loadChildren: () => import('./features/templates/templates.module').then(m => m.TemplatesModule) }
    ]
  },
  { path: '**', redirectTo: 'clinics' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
