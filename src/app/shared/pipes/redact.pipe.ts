import { Pipe, PipeTransform } from '@angular/core';

const PHONE = /\+?\d[\d\s-]{8,14}\d/g;
const NAMED_FIELDS = /("?(?:name|patientName|doctorName|displayName|phone|displayPhone)"?\s*[:=]\s*)"([^"]*)"/gi;

@Pipe({ name: 'redact', standalone: false })
export class RedactPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) {
      return '—';
    }
    return value
      .replace(NAMED_FIELDS, '$1"[redacted]"')
      .replace(PHONE, m => m.replace(/\d(?=[\d\s-]{2})/g, '•'));
  }
}
