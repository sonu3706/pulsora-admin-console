import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import { DataRequest, DataRequestExecuteResponse, DataRequestRequest, ItemsResponse } from '../../shared/models';

@Injectable({ providedIn: 'root' })
export class DataRequestsService {
  private readonly api = inject(ApiClient);

  list(): Observable<ItemsResponse<DataRequest>> {
    return this.api.get<ItemsResponse<DataRequest>>('/admin/data-requests');
  }

  create(request: DataRequestRequest): Observable<DataRequest> {
    return this.api.post<DataRequest>('/admin/data-requests', request);
  }

  execute(requestId: string): Observable<DataRequestExecuteResponse> {
    return this.api.post<DataRequestExecuteResponse>(`/admin/data-requests/${requestId}/execute`, {});
  }
}
