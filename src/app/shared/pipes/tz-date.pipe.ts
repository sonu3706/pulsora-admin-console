import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'tzDate', standalone: false })
export class TzDatePipe implements PipeTransform {
  transform(value: string | null | undefined, timeZone = 'Asia/Kolkata', style: 'datetime' | 'date' = 'datetime'): string {
    if (!value) {
      return '—';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    const options: Intl.DateTimeFormatOptions = style === 'date'
      ? { timeZone, dateStyle: 'medium' }
      : { timeZone, dateStyle: 'medium', timeStyle: 'short' };
    return new Intl.DateTimeFormat('en-IN', options).format(date);
  }
}
