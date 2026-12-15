import { FormGroup } from '@angular/forms';
import { ApiError } from '../../core/http/api-error';

export function applyBackendErrors(form: FormGroup, error: ApiError): string[] {
  const unmapped: string[] = [];
  for (const issue of error.fields) {
    const control = form.get(issue.field) ?? form.get(issue.field.split('.').pop() ?? '');
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), backend: issue.issue });
      control.markAsTouched();
    } else {
      unmapped.push(`${issue.field}: ${issue.issue}`);
    }
  }
  return unmapped;
}
