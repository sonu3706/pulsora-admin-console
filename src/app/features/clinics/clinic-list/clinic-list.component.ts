import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiError } from '../../../core/http/api-error';
import { Clinic, UUID_PATTERN } from '../../../shared/models';
import { ClinicsService } from '../clinics.service';

@Component({
  selector: 'app-clinic-list',
  standalone: false,
  templateUrl: './clinic-list.component.html',
  styleUrl: './clinic-list.component.scss'
})
export class ClinicListComponent implements OnInit, OnDestroy {
  private readonly clinics = inject(ClinicsService);
  private readonly router = inject(Router);

  readonly columns = ['name', 'slug', 'city', 'timezone', 'whatsapp', 'createdAt'];
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);
  readonly items = signal<Clinic[]>([]);
  readonly total = signal(0);
  readonly page = signal(0);
  readonly size = signal(20);
  readonly query = signal('');
  readonly openById = new FormControl('', { nonNullable: true, validators: [Validators.pattern(UUID_PATTERN)] });

  private readonly search$ = new Subject<string>();

  ngOnInit(): void {
    this.search$.pipe(debounceTime(300), distinctUntilChanged()).subscribe(q => {
      this.query.set(q);
      this.page.set(0);
      this.load();
    });
    this.load();
  }

  ngOnDestroy(): void {
    this.search$.complete();
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.clinics.list(this.query(), this.page(), this.size()).subscribe({
      next: res => {
        this.items.set(res.items);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: err => {
        this.error.set(ApiError.from(err));
        this.loading.set(false);
      }
    });
  }

  onPage(event: PageEvent): void {
    this.page.set(event.pageIndex);
    this.size.set(event.pageSize);
    this.load();
  }

  open(clinic: Clinic): void {
    void this.router.navigate(['/clinics', clinic.id]);
  }

  openId(): void {
    if (this.openById.invalid || !this.openById.value) {
      this.openById.markAsTouched();
      return;
    }
    void this.router.navigate(['/clinics', this.openById.value.trim()]);
  }
}
