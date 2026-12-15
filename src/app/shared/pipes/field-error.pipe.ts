import { Pipe, PipeTransform } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Pipe({ name: 'fieldError', standalone: false, pure: false })
export class FieldErrorPipe implements PipeTransform {
  transform(control: AbstractControl | null | undefined): string {
    const errors = control?.errors;
    if (!errors) {
      return '';
    }
    if (errors['backend']) {
      return String(errors['backend']);
    }
    if (errors['required']) {
      return 'Required';
    }
    if (errors['pattern']) {
      return 'Invalid format';
    }
    if (errors['min']) {
      return `Must be at least ${errors['min'].min}`;
    }
    if (errors['max']) {
      return `Must be at most ${errors['max'].max}`;
    }
    if (errors['minlength']) {
      return `At least ${errors['minlength'].requiredLength} characters`;
    }
    if (errors['maxlength']) {
      return `At most ${errors['maxlength'].requiredLength} characters`;
    }
    return 'Invalid value';
  }
}
