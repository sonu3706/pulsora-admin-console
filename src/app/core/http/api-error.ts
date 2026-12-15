import { HttpErrorResponse } from '@angular/common/http';
import { FieldIssue, ResponsePayload } from '../../shared/models';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: FieldIssue[] = []
  ) {
    super(message);
  }

  static from(err: unknown): ApiError {
    if (err instanceof ApiError) {
      return err;
    }
    if (err instanceof HttpErrorResponse) {
      const body = err.error as Partial<ResponsePayload<unknown>> | null;
      if (body && typeof body === 'object' && body.error) {
        return new ApiError(err.status, body.error.code, body.error.message, body.error.fields ?? []);
      }
      if (err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504) {
        return new ApiError(err.status, 'NETWORK', 'Cannot reach the Pulsora API. Check your connection and try again.');
      }
      return new ApiError(err.status, 'HTTP_' + err.status, err.message);
    }
    return new ApiError(0, 'UNKNOWN', err instanceof Error ? err.message : 'Unexpected error');
  }

  get isEndpointMissing(): boolean {
    return this.status === 404 || this.status === 405 || this.code === 'NOT_FOUND' || this.code === 'METHOD_NOT_ALLOWED';
  }
}
