import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/auth/auth.service';
import { SessionService } from '../../../core/auth/session.service';
import { ApiError } from '../../../core/http/api-error';

const MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'Email or password is incorrect.',
  FORBIDDEN: 'This account is disabled. Ask another Pulsora admin to re-enable it.',
  RATE_LIMITED: 'Too many attempts. Wait a few minutes before trying again.',
  NETWORK: 'Cannot reach the Pulsora API. Check your connection and try again.'
};

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly envName = environment.name;
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly showPassword = signal(false);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  ngOnInit(): void {
    const reason = this.route.snapshot.queryParamMap.get('reason');
    if (reason) {
      this.notice.set(reason);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(email.trim().toLowerCase(), password).subscribe({
      next: tokens => {
        if (tokens.user.role !== 'ADMIN') {
          this.loading.set(false);
          this.error.set('This console is for Pulsora staff. Doctors and receptionists use the Doctor app.');
          return;
        }
        this.session.start(tokens);
        void this.router.navigate(['/clinics']);
      },
      error: err => {
        const e = ApiError.from(err);
        this.loading.set(false);
        this.error.set(MESSAGES[e.code] ?? e.message);
      }
    });
  }
}
