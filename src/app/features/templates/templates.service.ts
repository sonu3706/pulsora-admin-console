import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import { ItemsResponse, Template } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class TemplatesService {
  private readonly api = inject(ApiClient);

  list(clinicId?: string): Observable<ItemsResponse<Template>> {
    return this.api.get<ItemsResponse<Template>>('/admin/templates', { clinicId });
  }

  sync(clinicId?: string): Observable<ItemsResponse<Template>> {
    return this.api.post<ItemsResponse<Template>>('/admin/templates/sync', {}, { params: { clinicId } });
  }
}
