import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiError } from '../../../core/http/api-error';
import { Clinic } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';

const TABS = ['overview', 'users', 'whatsapp', 'health'];

@Component({
  selector: 'app-clinic-detail',
  standalone: false,
  templateUrl: './clinic-detail.component.html',
  styleUrl: './clinic-detail.component.scss'
})
export class ClinicDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly clinics = inject(ClinicsService);

  readonly clinicId = this.route.snapshot.paramMap.get('clinicId') ?? '';
  readonly clinic = signal<Clinic | null>(null);
  readonly loading = signal(true);
  readonly error = signal<ApiError | null>(null);
  readonly tab = signal(Math.max(0, TABS.indexOf(this.route.snapshot.queryParamMap.get('tab') ?? '')));

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.clinics.get(this.clinicId).subscribe({
      next: clinic => {
        this.clinic.set(clinic);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }
}
