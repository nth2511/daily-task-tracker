# PRD: EPIC-001 — Login Using Email and Password

| Field | Value |
|-------|-------|
| Document type | Product Requirements Document |
| Epic | EPIC-001 |
| Version | 1.0 |
| Status | Final |
| Date | 2026-05-08 |
| Updated | 2026-05-08 |
| Author | Product Owner |
| Reviewers | Tech Lead, QA Lead |
| Implementation | ✅ Complete (feature/EPIC-001-login-auth) |

---

## 1. Overview

### 1.1 Summary

This PRD defines the requirements for the login feature of the **daily-task-tracker** web application. It covers credential-based authentication using email and password, session management, account protection, and post-login navigation.

This is the foundational authentication layer. All other features that operate on user-specific data depend on this epic being complete and stable.

### 1.2 Problem

The daily-task-tracker application has no authentication mechanism. Without one:
- Users cannot have private, persistent task lists.
- The application cannot associate data with an individual.
- The application cannot be deployed to any environment where user data needs to be protected.

### 1.3 Goal

Deliver a secure, accessible login experience that:
1. Authenticates registered users via email and password.
2. Issues a short-lived JWT access token and (optionally) a 7-day refresh token.
3. Redirects the user to their daily task dashboard after successful login.
4. Protects users and the system against credential-stuffing and brute-force attacks.

### 1.4 Non-Goals (This Epic)

- User registration
- Password reset / forgot-password
- Social login (OAuth)
- Two-factor authentication
- Mobile native apps

---

## 2. User Stories and Acceptance Criteria

> Acceptance criteria use **Given / When / Then** format.
> Each criterion has a unique ID: `EPIC-001-AC##`.

---

### US-001 — Successful Login (Happy Path)

**Story:** As a registered user, I want to log in with my email and password so that I can access my personal task list.

#### EPIC-001-AC01 — Valid credentials redirect to daily dashboard

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A registered user is on the login page and their account is not locked |
| When | They enter a valid email and correct password, then submit the form |
| Then | The API returns HTTP 200 with a signed JWT access token and sets an HttpOnly refresh-token cookie; the frontend stores the access token in memory; the user is redirected to the today's task list page (`/dashboard/today`); no login error message is shown |

#### EPIC-001-AC02 — Redirect-after-login: return to intended destination

| Field | Detail |
|-------|--------|
| Priority | Should Have |
| Given | An unauthenticated user attempts to navigate directly to a protected route (e.g., `/tasks/2026-05-08`) |
| When | The router intercepts and redirects them to the login page, storing the intended URL in session or URL parameter |
| Then | After successful login, the user is redirected to the originally intended URL (`/tasks/2026-05-08`), not the default dashboard; the stored intended URL is cleared after the redirect |

#### EPIC-001-AC03 — Redirect target is validated (same-origin only)

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | The redirect-after-login parameter or stored URL contains an external or absolute URL (e.g., `https://evil.example.com`) |
| When | Login succeeds |
| Then | The application ignores the external URL and redirects to the default dashboard (`/dashboard/today`); no open-redirect occurs |

---

### US-002 — Invalid Credentials

**Story:** As a user who entered incorrect credentials, I want to see a clear error message without hints about which field is wrong.

#### EPIC-001-AC04 — Wrong password shows generic error

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A registered user is on the login page |
| When | They enter a valid email but an incorrect password, then submit the form |
| Then | The API returns HTTP 401; the frontend displays "Invalid email or password. Please try again."; no indication is given as to whether the email or the password was wrong; the password field is cleared; the email field retains its value |

#### EPIC-001-AC05 — Non-existent email shows the same generic error

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user is on the login page |
| When | They enter an email that does not exist in the system, then submit the form |
| Then | The API returns HTTP 401 after the same response time as a valid-email / wrong-password attempt (timing-safe comparison); the frontend displays the identical message "Invalid email or password. Please try again."; no information is leaked about whether the email exists |

#### EPIC-001-AC06 — API responds within performance budget on failure

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | The login endpoint receives a request with invalid credentials |
| When | The server processes the request (including password hash check or timing-safe dummy check) |
| Then | The API responds within 500 ms at the 95th percentile (p95 ≤ 500 ms); response time does not differ meaningfully between an unknown email and a wrong password for an existing user |

---

### US-003 — Empty Field Validation

**Story:** As a user who left a field empty, I want to see a specific validation message for each empty field.

#### EPIC-001-AC07 — Email field empty on submit

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user is on the login page and has left the email field empty |
| When | They click the submit button (password may or may not be filled) |
| Then | The form does not submit to the server; an inline validation error "Email is required" appears below the email field; the field receives focus and an ARIA `aria-describedby` or `aria-errormessage` attribute pointing to the error message |

#### EPIC-001-AC08 — Password field empty on submit

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user is on the login page, has entered an email, but left the password field empty |
| When | They click the submit button |
| Then | The form does not submit to the server; an inline validation error "Password is required" appears below the password field; the field receives focus with an accessible error linkage |

#### EPIC-001-AC09 — Both fields empty on submit

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user is on the login page and both the email and password fields are empty |
| When | They click the submit button |
| Then | The form does not submit to the server; both "Email is required" and "Password is required" error messages appear simultaneously under their respective fields; focus moves to the email field |

#### EPIC-001-AC10 — Invalid email format

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user enters text in the email field that is not a valid email format (e.g., "notanemail") |
| When | They submit the form |
| Then | The form does not submit to the server; an inline validation error "Please enter a valid email address" appears below the email field |

---

### US-004 — Account Lockout

**Story:** As a user who has failed to log in 5 times in 15 minutes, I want my account to be temporarily locked.

#### EPIC-001-AC11 — Account locks after 5 consecutive failures within 15 minutes

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user has made 4 failed login attempts for a given email within the past 15 minutes |
| When | They submit a 5th failed attempt |
| Then | The API returns HTTP 429; the account is locked for the remainder of the 15-minute window from the first failed attempt; the frontend displays "Your account has been temporarily locked due to too many failed attempts. Please try again in X minutes." where X is the remaining cooldown rounded up to the nearest minute |

#### EPIC-001-AC12 — Locked account rejects valid credentials during lockout window

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user's account is in the locked state |
| When | They submit correct credentials |
| Then | The API returns HTTP 429 with the lockout message; login is denied; the lockout timer is not reset by the correct-credentials attempt |

#### EPIC-001-AC13 — Account unlocks automatically after the window expires

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user's account was locked 15 minutes ago |
| When | They submit correct credentials after the lockout window has expired |
| Then | The API accepts the credentials, resets the failed-attempt counter, and returns HTTP 200 with a valid token; the user is redirected to the dashboard |

#### EPIC-001-AC14 — Failed-attempt counter resets on successful login

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user has made 3 failed attempts but not yet triggered lockout |
| When | They successfully log in with correct credentials |
| Then | The failed-attempt counter for that email is reset to 0 in the database |

---

### US-005 — Logout

**Story:** As a logged-in user, I want to log out so that my session is terminated.

#### EPIC-001-AC15 — Logout terminates session and redirects to login

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user is logged in (access token in memory, refresh-token cookie set) |
| When | They click the logout button |
| Then | The frontend calls `POST /auth/logout`; the API invalidates the refresh token in the database (marks as revoked) and clears the HttpOnly cookie; the frontend clears the in-memory access token and any cached user state; the user is redirected to the login page (`/login`) |

#### EPIC-001-AC16 — Post-logout, protected routes redirect to login

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user has just logged out |
| When | They navigate (or use the browser back button) to any protected route |
| Then | The router guard detects no valid access token; the user is redirected to the login page; the previously viewed content is not shown |

#### EPIC-001-AC17 — Revoked refresh token cannot be used to obtain a new access token

| Field | Detail |
|-------|--------|
| Priority | Must Have |
| Given | A user has logged out (refresh token revoked in the database) |
| When | A request is made to `POST /auth/refresh` with the revoked refresh-token cookie |
| Then | The API returns HTTP 401; no new access token is issued; the HttpOnly cookie is cleared in the response |

---

### US-006 — Remember Me / Session Persistence

**Story:** As a user who prefers to stay logged in, I want a "Remember me" option for 7-day persistence.

#### EPIC-001-AC18 — "Remember me" checked: 7-day refresh token issued

| Field | Detail |
|-------|--------|
| Priority | Should Have |
| Given | A user checks "Remember me" before submitting valid credentials |
| When | Login succeeds |
| Then | The API issues a refresh token with a 7-day TTL stored in an HttpOnly, Secure, SameSite=Strict cookie; the access token TTL remains 15 minutes; the user remains authenticated across browser restarts for up to 7 days via silent refresh |

#### EPIC-001-AC19 — "Remember me" unchecked: session-scoped token issued

| Field | Detail |
|-------|--------|
| Priority | Should Have |
| Given | A user does not check "Remember me" before submitting valid credentials |
| When | Login succeeds |
| Then | The refresh token cookie is a session cookie (no `Max-Age` / `Expires` attribute), meaning it is deleted when the browser session ends; on next browser open, the user must log in again |

#### EPIC-001-AC20 — Silent token refresh before access token expiry

| Field | Detail |
|-------|--------|
| Priority | Should Have |
| Given | A user is authenticated and their access token will expire within 2 minutes |
| When | The frontend detects the impending expiry (or receives a 401 from an API call) |
| Then | The frontend automatically calls `POST /auth/refresh` using the refresh-token cookie; if successful, the new access token replaces the old one in memory and the user's session continues uninterrupted; if the refresh fails, the user is redirected to the login page |

---

### US-007 — Password Visibility Toggle

**Story:** As a user entering my password, I want a visibility toggle to verify what I typed.

#### EPIC-001-AC21 — Toggle shows/hides password text

| Field | Detail |
|-------|--------|
| Priority | Should Have |
| Given | A user is on the login page and the password field is of type `password` |
| When | They click the show/hide toggle icon adjacent to the password field |
| Then | The input type switches between `password` (masked) and `text` (visible); the toggle icon updates to reflect the current state (eye / eye-slash icon); the cursor position within the field is preserved |

#### EPIC-001-AC22 — Toggle is keyboard accessible

| Field | Detail |
|-------|--------|
| Priority | Must Have (accessibility) |
| Given | A keyboard-only user navigates to the password visibility toggle |
| When | They press Enter or Space on the toggle |
| Then | The toggle activates; the toggle has a visible focus indicator; it has an `aria-label` or `aria-pressed` attribute that announces the current state to screen readers ("Show password" / "Hide password") |

---

## 3. Non-Functional Requirements

### 3.1 Performance

| Requirement | Target |
|-------------|--------|
| Login API response time (success path) | p95 ≤ 500 ms |
| Login API response time (failure path) | p95 ≤ 500 ms (must not differ from success to prevent timing attacks) |
| Time-to-interactive for login page | ≤ 2 s on 4G (simulated) |
| Token refresh call | p95 ≤ 200 ms |

### 3.2 Security

| Requirement | Specification |
|-------------|--------------|
| Password storage | bcrypt (cost factor ≥ 12) or argon2id (m=65536, t=3, p=1); plaintext storage is a blocking defect |
| Access token | JWT, signed with RS256 or HS256 (≥ 256-bit secret); TTL = 15 minutes |
| Refresh token | Opaque random token (≥ 256-bit entropy); hashed before database storage; TTL = 7 days (remember me) or session-scoped |
| Refresh token cookie attributes | `HttpOnly`, `Secure`, `SameSite=Strict` |
| Access token storage | In-memory only; never `localStorage` or `sessionStorage` |
| HTTPS | All traffic must be HTTPS; HTTP requests redirect 301 to HTTPS |
| Rate limiting | Login endpoint: max 10 requests per IP per minute |
| Account lockout | 5 failed attempts within 15-minute window |
| Timing-safe credential check | When email does not exist, run a dummy bcrypt/argon2 hash to normalise response time |
| Error messages | Generic; no field-level hints; identical for wrong password and unknown email |
| Open-redirect protection | Redirect target must be same-origin |
| Token revocation | Refresh tokens stored (hashed) and individually revocable |
| Security headers | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Content-Security-Policy` |

### 3.3 Accessibility

| Requirement | Standard |
|-------------|---------|
| Compliance target | WCAG 2.1 Level AA |
| Keyboard navigation | All interactive elements reachable and operable via keyboard |
| Focus indicators | Visible focus ring; minimum contrast ratio 3:1 |
| Screen reader support | Labels programmatically associated; error messages linked via `aria-describedby`; dynamic errors use `role="alert"` |
| Colour contrast | Text contrast ≥ 4.5:1 (normal), ≥ 3:1 (large text / UI components) |
| Touch target size | ≥ 44 × 44 CSS px |
| Error state | `aria-invalid="true"` on errored inputs |

### 3.4 Browser / Platform Compatibility

| Browser | Minimum Version |
|---------|----------------|
| Chrome | Latest 2 major versions |
| Firefox | Latest 2 major versions |
| Safari | Latest 2 major versions (macOS + iOS) |
| Edge (Chromium) | Latest 2 major versions |
| Mobile Safari (iOS) | iOS 16+ |
| Chrome for Android | Latest 2 major versions |

Responsive layout required: 320 px – 768 px mobile, ≥ 1024 px desktop.

### 3.5 Observability

| Event | Properties |
|-------|-----------|
| `auth.login.attempt` | `{ email_hash: sha256(email), remember_me: bool }` |
| `auth.login.success` | `{ user_id, remember_me: bool, redirect_url: string }` |
| `auth.login.failure` | `{ reason: 'invalid_credentials' \| 'locked' \| 'validation_error' }` |
| `auth.logout` | `{ user_id, session_duration_seconds: number }` |
| `auth.token.refresh` | `{ user_id, success: bool }` |
| `auth.lockout.triggered` | `{ email_hash: sha256(email), attempt_count: 5 }` |

**Privacy:** Never log raw email addresses or passwords. Hash emails with SHA-256 before logging.

---

## 4. API Contracts (Summary)

> Detailed contracts are owned by the Tech Design.

| Endpoint | Method | Success | Failure |
|----------|--------|---------|---------|
| `/auth/login` | POST | 200 + `{ access_token, user: { id, email } }` + Set-Cookie: refresh_token | 401 (invalid creds), 429 (locked) |
| `/auth/logout` | POST | 204 | 401 (not authenticated) |
| `/auth/refresh` | POST | 200 + `{ access_token }` | 401 (revoked/expired cookie) |

---

## 5. Rollout Strategy

| Phase | Scope | Criteria to proceed |
|-------|-------|---------------------|
| Internal dev / staging | Engineering and QA team only | All acceptance criteria pass |
| Closed beta | Seed users (manually created accounts) | Zero P0/P1 bugs; login success rate ≥ 99% in staging |
| General availability | All users (registration epic must ship first) | Login error rate < 0.5% in production for 24 hours post-deploy |

**Feature Flags:**

| Flag | Default | Purpose |
|------|---------|---------|
| `auth.remember_me.enabled` | `true` | Kill switch for Remember Me |
| `auth.lockout.enabled` | `true` | Disable lockout during load testing |

**Rollback:** Login endpoint is a new route — rollback is a deploy of the prior release. Refresh tokens can be bulk-revoked via a single SQL update.

---

## 6. Success Metrics

| Metric | Target |
|--------|--------|
| Login success rate | ≥ 99% of valid login attempts succeed |
| Login p95 latency | ≤ 500 ms |
| Account lockout false-positive rate | < 0.1% of daily active users |
| Session refresh success rate | ≥ 99.5% |
| Logout success rate | 100% |
| Accessibility audit | Zero WCAG 2.1 AA violations on login page |
