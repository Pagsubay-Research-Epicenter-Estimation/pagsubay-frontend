## Welcome to Pagsubay Research Frontend Repository

This repository houses the frontend composition of the Epicenter Estimation Project created by the Pagsubay Research Team

## File structure:

-Create main folder in your device (pagsubay-frontend)
<br>
-Create host folder for every ticket (e.g. pagsubay-26-repoSetup)

## Cloning process:

-> Copy repo link <br> -> VS Code <br> -> Open Ticket host folder <br> -> Terminal <br> -> run command "git clone https://github.com/pagsubayresearch25/pagsubay-frontend.git" <br> -> cd pagsubay-frontend <br> -> npm i

## How to run:

cd pagsubay-frontend
<br>
npm run dev

## Branch naming:

Feat: features that you've added to the porject
<br>
Chore: Tasks that you've done for the project
<br>
Fix: bug fixes or for QA tickets
<br>
Refactor: Code improvements and feature fixing

e.g.
<br>
feat/1--repoSetup
<br>
chore/1--changedTheBackgroundColor
<br>
fix/1--fixedImageAlignment
<br>
refactor/1--improvedLandingPageResponsiveness

## Commit messages:

feat: commit message
<br>
fix: commit message
<br>
refactor: commit message
<br>
chore: commit message

## Commits Guidelines:

Commit often but meaningful
Small, logical commits to make it easier to review, understand, and roll back changes if needed.
Always start the commit message with a verb:

## feat: Add/Change/Made/Remove something

## Pull Requersts Format:

Feature:
<br>
-Description
<br>
-Description
<br>
-Description
<br>
Image(screenshot both desktop & mobile if necessary):
<br>
Ticket link:

## Authentication

The browser calls NestJS directly. Set `NEXT_PUBLIC_API_BASE_URL` in the frontend
(e.g. `http://localhost:3001`) and set `FRONTEND_URL` in the NestJS environment to
the exact frontend origin (e.g. `http://localhost:3000`). Use the same hostname
throughout local development; do not mix `localhost` and `127.0.0.1`.

NestJS owns the HttpOnly access and refresh cookies. Access JWTs expire after
15 minutes. Refresh sessions have an absolute expiry of 24 hours by default, or
30 days when the user selects **Remember me**. Refreshing does not extend that
expiry. Without remember-me, cookies are browser-session cookies (browser session
restore may retain them); with remember-me, the access cookie lasts 15 minutes
and the refresh cookie lasts until the session's absolute expiry.
`POST /auth/login` sets the cookie and returns `{ message, data: { user } }`.
`GET /auth/me` restores the current profile as `{ message, data: user }`.
The profile contains `id`, `email`, `firstName`, `lastName`, and `role`.
`POST /auth/refresh` rotates the refresh token and sets fresh cookies.
`POST /auth/logout` revokes the session and clears both cookies. No token is stored
in browser storage. Refresh tokens are random opaque secrets; only SHA-256 hashes
are stored. Reusing a consumed token revokes its entire session, including access
JWTs, because each protected request checks the session and current account.

The frontend retries an authenticated 401 once after refresh. Concurrent requests
share one renewal; browsers with Web Locks also serialize renewal across tabs and
check whether another tab already renewed the cookie. Without Web Locks,
simultaneous cross-tab refreshes can trigger strict reuse detection and require
sign-in again. Network/server failures show an error rather than clearing the
session. Login, refresh, and logout require an `Origin` matching `FRONTEND_URL`.
Non-browser clients must send that header too.

Access is hierarchical:

| Account role | Allowed frontend areas | Login destination |
| --- | --- | --- |
| USER | `/user` | `/user` |
| ADMIN | `/user`, `/admin` | `/admin` |
| SUPER_ADMIN | `/user`, `/admin`, `/superadmin` | `/superadmin` |

`components/layout/AuthBoundary.tsx` waits for the session check before rendering
protected content. React Query owns session data through `lib/hooks/useUser.ts`;
Zustand remains responsible for UI state. Failed session checks show a retry
screen; a 401 after failed renewal signs the browser out and clears private query
data. A 403 does not sign the user out. Sessions are rechecked on mount, window focus, reconnect, and
every 30 seconds while the page is visible. Logout clears the query cache.

Frontend route checks control rendering; NestJS guards enforce API access.
JWT validation reads the current account from the database on each protected
request, so suspended, rejected, pending, and deleted accounts are denied, and
role changes take effect without waiting for the old JWT to expire. Suspension
blocks requests immediately; an idle page notices on the next session check.
This does not cancel operations that were already authorized and in flight.

## Authentication follow-up work

- Schedule cleanup of expired session families (cascade deletes their token
  history). Retain consumed token hashes until family expiry for reuse detection.
- Browsers without Web Locks need additional coordination if seamless concurrent
  multi-tab refresh is required.
- Add password recovery/reset and password-change flows, including session
  invalidation after a credential change.
- Finish invitation/registration integration: align `/signup` versus
  `/registration`, resolve resend semantics, and match password validation.
- Decide whether `jobTitle` and `organization` are persisted profile fields.
  Registration currently sends them but the backend DTO rejects them.
- Finish KYC approval/rejection, document retrieval, and the pending/rejected
  account experience. Remove the unused pending-account token returned by signup
  or replace it with explicitly limited onboarding access.
- Implement the missing user-management APIs, including the suspension action.
  Existing auth checks already enforce a status change once persisted.
- Review resource-level authorization for submission/document reads, resolve
  the overlapping `/submission/:id` and `/submission/:status` routes, and keep
  the compute service private or add service-to-service authentication.
- Before production, settle deployment origins and cookie policy, extend
  the auth origin checks to other cookie-authenticated mutations, and test browser cookie
  restrictions across the chosen domains. Production currently uses
  `SameSite=None; Secure`; CORS alone is not CSRF protection.
- Add browser integration coverage for reload, direct/deep links, all role
  combinations, session expiry, suspension, role changes, and multiple tabs.
  Update backend API documentation to match cookie auth and current endpoints.

Verification: frontend auth tests cover the access matrix and session API
responses; backend auth tests cover cookie settings, profile responses, current
roles, and account-status enforcement. Local full type checks also require the
installed OpenLayers package and a Prisma client regenerated from the current
backend schema. The refresh-session change requires the backend migration
`20261126000000_auth_sessions`. Before starting the updated backend, run
`npx prisma migrate deploy` and `npx prisma generate` in `pagsubay-backend`.
Deploy frontend and backend together. Existing JWTs have no session ID and users
must sign in again. The unauthenticated developer-token endpoint was removed.
Migration deployment and live browser/database integration have not been run as
part of local verification.
