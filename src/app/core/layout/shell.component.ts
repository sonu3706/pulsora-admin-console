import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Subscription, interval } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { SessionService } from '../auth/session.service';
import { NavBadgesService } from '../services/nav-badges.service';

@Component({
  selector: 'app-shell',
  standalone: false,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  private readonly session = inject(SessionService);
  readonly badges = inject(NavBadgesService);
  readonly envName = environment.name;
  readonly user = this.session.user;
  private poll?: Subscription;

  ngOnInit(): void {
    this.badges.refresh();
    this.poll = interval(60_000).subscribe(() => this.badges.refresh());
    this.auth.me().subscribe({
      next: me => {
        if (me.role !== 'ADMIN') {
          this.auth.logout('This console is for Pulsora staff.');
        }
      },
      error: () => undefined
    });
  }

  ngOnDestroy(): void {
    this.poll?.unsubscribe();
  }

  logout(): void {
    this.auth.logout();
  }
}
