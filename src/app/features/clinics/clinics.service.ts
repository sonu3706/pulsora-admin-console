import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import {
  Clinic, ClinicHealth, ClinicRequest, ClinicSettings, ClinicSettingsRequest, ItemsResponse, PageResponse,
  Template, User, UserRequest, UserStatus, WhatsappNumber, WhatsappNumberRequest
} from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class ClinicsService {
  private readonly api = inject(ApiClient);

  list(q: string, page: number, size: number): Observable<PageResponse<Clinic>> {
    return this.api.get<PageResponse<Clinic>>('/clinics', { q: q || undefined, page, size });
  }

  get(clinicId: string): Observable<Clinic> {
    return this.api.get<Clinic>(`/clinics/${clinicId}`);
  }

  create(request: ClinicRequest, idempotencyKey: string): Observable<Clinic> {
    return this.api.post<Clinic>('/clinics', request, { idempotencyKey });
  }

  updateSettings(clinicId: string, request: ClinicSettingsRequest): Observable<ClinicSettings> {
    return this.api.patch<ClinicSettings>(`/clinics/${clinicId}/settings`, request);
  }

  linkWhatsapp(clinicId: string, request: WhatsappNumberRequest): Observable<WhatsappNumber> {
    return this.api.post<WhatsappNumber>(`/clinics/${clinicId}/whatsapp-number`, request);
  }

  listUsers(clinicId: string, page: number, size: number): Observable<PageResponse<User>> {
    return this.api.get<PageResponse<User>>(`/clinics/${clinicId}/users`, { page, size });
  }

  createUser(clinicId: string, request: UserRequest, idempotencyKey: string): Observable<User> {
    return this.api.post<User>(`/clinics/${clinicId}/users`, request, { idempotencyKey });
  }

  setUserStatus(userId: string, status: UserStatus): Observable<User> {
    return this.api.patch<User>(`/users/${userId}`, { status });
  }

  health(clinicId: string): Observable<ClinicHealth> {
    return this.api.get<ClinicHealth>(`/admin/clinics/${clinicId}/health`);
  }

  templates(clinicId: string): Observable<ItemsResponse<Template>> {
    return this.api.get<ItemsResponse<Template>>('/admin/templates', { clinicId });
  }

  syncTemplates(clinicId: string): Observable<ItemsResponse<Template>> {
    return this.api.post<ItemsResponse<Template>>('/admin/templates/sync', {}, { params: { clinicId } });
  }
}
