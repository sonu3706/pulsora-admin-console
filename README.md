# Pulsora Admin Console

Internal web app for Pulsora staff to run the pilot: onboard clinics, link WhatsApp numbers, watch outbox failures, and answer DPDP data requests. Angular 22 + Angular Material, NgModule-based multi-module architecture, talking to `pulsora-backend`.

## Run

```bash
npm install
npm start
```

`npm start` serves on http://localhost:4200 and proxies `/api` to `http://localhost:8080` (see `proxy.conf.json`). Sign in with an `ADMIN` user's email and password (`POST /auth/login`). The dev backend bootstraps `admin@pulsora.in` / `admin123` on startup; set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` and `ADMIN_PHONE` to change or create the admin on any environment.

```bash
npm run build
```

Production build uses `src/environments/environment.prod.ts` (`https://api.pulsora.in/api/v1`, red PROD banner). Development uses the amber DEV banner and the proxy.

## Architecture

```
src/app/
  core/            loaded once: HTTP client wrapper, interceptors, session, guards, shell layout
    http/          ApiClient (unwraps ResponsePayload), ApiError, request-id / error / auth interceptors
    auth/          SessionService (sessionStorage, 8-hour cap), AuthService (login, refresh, /me), guards
    layout/        ShellComponent (sidebar + top bar), EnvBannerComponent
    services/      NotifyService (snackbars), NavBadgesService (dead-letter and due-soon counts)
  shared/          imported by every feature: Material re-exports, API models, pipes, UI components
  features/        one lazy-loaded NgModule per screen group
    auth/          A1 email + password login (ADMIN role only)
    clinics/       A2 list, A3 detail (Overview, Users, WhatsApp, Health tabs)
    onboarding/    A4 wizard with localStorage draft
    events/        A5 outbox console with retry and redacted detail drawer
    data-requests/ A6 DPDP requests with typed double confirmation
    templates/     A7 WhatsApp templates with Meta sync
```

Every request carries `X-Request-Id`; creates carry `Idempotency-Key`. A 401 triggers one silent refresh, then logout.

## Backend endpoints this app expects but the backend does not have yet

- `GET /clinics` (paged list) — the clinics screen shows an "open by ID" fallback until it exists.
- `PATCH /users/{id}` with `{ "status": "DISABLED" | "ACTIVE" }` — deactivate shows a clear error until it exists.
- CORS allow-list for the admin origin when served from a different host than the API.
