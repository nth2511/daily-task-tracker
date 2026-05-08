# EPIC-001: Login Using Email and Password

| Field | Value |
|-------|-------|
| Epic ID | EPIC-001 |
| Title | Login Using Email and Password |
| Status | Implementing |
| Priority | Must Have |
| Created | 2026-05-08 |
| Updated | 2026-05-08 |
| Owner | Developer (Claude) |
| Platform | Full-Stack Web (Frontend + REST API) |

---

## Problem Statement

Users of the daily-task-tracker application have no way to authenticate themselves. Without a login mechanism, the application cannot associate tasks with individual users, protect personal data, or provide a personalised experience. Every user who visits the app sees the same (empty) state, and no data can be persisted securely across sessions.

This epic delivers the foundational credential-based authentication gate that every subsequent feature depends on.

---

## Business Value

| Stakeholder | Value Delivered |
|-------------|-----------------|
| End user | Personal task data is private and persisted across devices and sessions |
| Product team | Enables all per-user features (task lists, notifications, preferences) |
| Security / compliance | Data is access-controlled; meets baseline credential-security standards |
| Engineering | Establishes the auth contract (JWT + refresh tokens) used by all future epics |

**Why now:** This is EPIC-001 — the greenfield baseline. No other epic can ship until users can log in. Blocking every downstream feature makes this the single highest-priority item on the backlog.

---

## Target User

**Primary:** Any registered user of the daily-task-tracker web application who wants to view, manage, and track their daily tasks.

**Persona sketch:**
- Individual knowledge worker, student, or personal productivity enthusiast
- Accesses the app from a modern desktop or mobile browser
- Expects their task data to be private and automatically available when they return

---

## Scope

### In Scope

- Login form: email field + password field + submit button
- Password visibility toggle
- "Remember me" checkbox (7-day refresh token when checked)
- Client-side field validation (empty field detection, individual error messages)
- Server-side credential validation (email + hashed password lookup)
- Secure password storage (bcrypt or argon2id)
- JWT access token issuance on success
- Refresh token issuance and storage (HttpOnly cookie)
- Post-login redirect to today's task list (`/dashboard/today`)
- Redirect-after-login: if the user was navigating to a protected page, redirect back after successful login
- Account lockout after 5 failed attempts within a 15-minute window
- Lockout message with cooldown indication (no hint about which field caused failure)
- Generic invalid-credentials error (no field-level hint for security)
- Logout: session termination, token invalidation, redirect to login page
- HTTPS enforcement (all traffic)
- Rate limiting on the login endpoint

### Out of Scope

- User registration / sign-up flow (separate epic)
- Password reset / forgot-password flow (separate epic)
- Social login (Google, GitHub, etc.) — not in this epic
- Two-factor authentication (2FA) — not in this epic
- Admin user management
- Email verification
- Mobile native apps (iOS / Android)
- SSO / SAML / LDAP

---

## User Stories

| ID | Story | Priority |
|----|-------|----------|
| US-001 | As a registered user, I want to log in with my email and password so that I can access my personal task list. | Must Have |
| US-002 | As a user who entered incorrect credentials, I want to see a clear error message (without hints about which field is wrong) so that I am informed of the failure without exposing security details. | Must Have |
| US-003 | As a user who left a field empty, I want to see a specific validation message for each empty field so that I know exactly what to fix. | Must Have |
| US-004 | As a user who has failed to log in 5 times in 15 minutes, I want my account to be temporarily locked and to receive a clear message about this so that I am not confused about why login is failing. | Must Have |
| US-005 | As a logged-in user, I want to log out so that my session is terminated and my data is protected on shared devices. | Must Have |
| US-006 | As a user who prefers to stay logged in, I want a "Remember me" option so that I can remain authenticated for up to 7 days without re-entering credentials. | Should Have |
| US-007 | As a user who was navigating to a protected page before logging in, I want to be redirected back to that page after login so that I don't lose my place. | Should Have |
| US-008 | As a user entering my password, I want a visibility toggle so that I can verify what I typed without retyping. | Should Have |

---

## Affected Areas

| Area | Impact |
|------|--------|
| Frontend — Auth pages | New: `LoginPage` component, form validation, error display, redirect logic |
| Frontend — Router | Add route guards; protect all non-public routes; store intended destination for redirect-after-login |
| Frontend — Auth state | New: auth context / store (JWT storage, expiry awareness, logout action) |
| API — Auth endpoints | New: `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh` |
| API — Middleware | New: JWT validation middleware applied to all protected routes |
| Database — Users table | Existing (or new) users table with `email`, `password_hash`, `failed_attempts`, `lockout_until` columns |
| Database — Refresh tokens table | New: refresh token storage (token hash, user ID, expires_at, revoked) |
| Infrastructure | HTTPS termination, rate-limiter config on auth endpoint |

---

## Dependencies

| Dependency | Type | Status | Owner |
|------------|------|--------|-------|
| User accounts exist in the database | Data | Blocked — registration epic not yet planned | Engineering |
| HTTPS certificate / TLS termination | Infrastructure | Assumed available (greenfield) | DevOps |
| Password hashing library (bcrypt / argon2id) | Library | Available via npm / pip / etc. | Engineering |
| JWT library | Library | Available (jsonwebtoken / PyJWT / equivalent) | Engineering |
| Rate-limiting middleware | Library / Infrastructure | Available (express-rate-limit / nginx / API gateway) | Engineering |
| UI component library / design tokens | Design | Assumed greenfield, no existing system | Design |
| Database (PostgreSQL / MySQL / equivalent) | Infrastructure | Must be provisioned before implement phase | DevOps |

---

## Epic Phases

| Phase | Agent | Status | Key Output |
|-------|-------|--------|------------|
| Plan | Product Owner | ✅ Complete | `EPIC-001.md`, `PRD.md` |
| Design | Tech Lead | ✅ Complete | `TECH-DESIGN.md` |
| Test Plan | QA Engineer | ✅ Complete | `TEST-PLAN.md` |
| Implement | Developer | ✅ Complete | Feature branch `feature/EPIC-001-login-auth` (41 files, 4031 LOC) |
| Review | Tech Lead | ⏳ In Progress | Awaiting code review against PRD + tech design |
| Execute Test | QA Engineer | ⏳ Pending | UAT on merged code |
| Release | Release Engineer | ⏳ Pending | Version tag + changelog |
| Monitor | Observability Engineer | ⏳ Pending | `HEALTH-REPORT.md` |
| Doc Sync | Technical Writer | ⏳ Pending | `DOC-REVERSE-SYNC.md` |

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Generic error messages frustrate legitimate users who can't tell what's wrong | Medium | Medium | Add in-app "forgot password" CTA alongside the generic error (separate epic, but surface the link now) |
| Account lockout can be exploited as a denial-of-service vector (attacker locks out a known email) | Medium | High | Implement IP-based rate limiting in addition to email-based lockout; alert on lockout spikes |
| JWT stored in localStorage is vulnerable to XSS | High | High | Store access token in memory only; use HttpOnly cookie for refresh token |
| Short access token lifetime (15 min) causes poor UX if refresh fails silently | Medium | Medium | Implement silent refresh; show re-login prompt gracefully if refresh fails |
| Password-hashing cost factor too low in prod | Low | High | Enforce minimum bcrypt cost factor = 12 (or argon2id m=65536, t=3) in deploy config, not code |
| Redirect-after-login opens open-redirect vulnerability if destination URL is not validated | Medium | High | Validate redirect target is same-origin before redirecting |
| No registration flow means testing requires seeded database users | High (for dev/test) | Medium | Provide database seed script with test users as part of the implement task |
