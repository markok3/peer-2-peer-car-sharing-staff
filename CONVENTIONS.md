# Car sharing staff console: project rules

The support console for platform staff: a separate Next.js app (port 3001) next to the renter and host app
(`../peer-2-peer-car-sharing-frontend`, port 3000). The backend is the Spring Modulith app in
`../peer-2-peer-car-sharing`; this app only calls its staff endpoints (`/api/v1/admin/**`, role STAFF).
Login is Keycloak's `staff` realm through Auth.js / NextAuth v5.
Next.js-specific agent notes are in `AGENTS.md`.

Plans: `../peer-2-peer-car-sharing/docs/support/support-system-v2-plan-in-app-messaging.md`, then
`support-system-v3-separate-staff-app.md` (why this is its own app). Keep later iterations as new `-v4-...` files.

> Do not write tests. Verify changes with `npm run lint`, `npx tsc --noEmit` and `npm run build`.

## Why a separate app

Staff tools have their own users (realm `staff`), their own release pace and their own risks (they see every
account). Keeping them out of the public bundle means no staff routes, code or cookies ship to renters and hosts, and
the console can later sit behind a VPN or an IP allow-list without touching the public site. It follows the same
rules and design system as the main frontend, so code and components move freely between the two.

## Same rules as the main frontend

Read `../peer-2-peer-car-sharing-frontend/CONVENTIONS.md`: architecture (feature folders, the five layers from
[mrdulin's React + Redux architecture](https://github.com/mrdulin/blog/issues/95)), rules, Auth, loading states.
In short:

- `features/<f>/{models,schemas,api,store,hooks,components}`; components get data and actions only from hooks; thunks
  call the `api/` server actions; selectors (`createSelector`) shape store data.
- shadcn/ui components only (`components/ui`, copied from the main app; add more with the shadcn CLI), Tailwind v4,
  theme "Midnight Pink" (`app/globals.css`, keep in sync with the main app's), font Onest.
- Every form: React Hook Form + zod (v4, `{ error: ... }`) with shadcn's `Field` components; server field errors
  through `lib/forms/applyServerErrors`.
- Tokens stay on the server: `httpClient(path, { accessToken })` in server actions; the browser never sees a token.

## Folder layout

```
src/
├── app/
│   ├── layout.tsx              # Onest, <AppProviders>, sidebar shell (StaffSidebar)
│   ├── page.tsx                # Case queues (?queue=MINE default, UNASSIGNED, OPEN, WAITING, INTERNAL, SOLVED, CLOSED)
│   ├── cases/[caseId]/         # One case: thread, reply / internal note, macros, controls, requester panel
│   ├── macros/                 # Saved replies
│   ├── accounts/               # Search renters and hosts; accounts/[renters|hosts]/[id]?case= one account
│   ├── audit-log/              # Staff audit log (supervisors)
│   ├── cars/                   # Search every car; cars/[listingId]?case= one car
│   ├── trips/                  # Search every trip; trips/[bookingId]?case= one trip
│   ├── claims/                 # Damage claims queue; claims/[claimId]?case= one claim
│   ├── login/route.ts          # Starts the Keycloak login (staff realm)
│   └── api/auth/[...nextauth]/ # Auth.js callbacks
├── auth.ts                     # NextAuth: one Keycloak provider (keycloak-staff), own cookie names
├── proxy.ts                    # Every page needs a staff login; refreshes the access token
├── features/
│   ├── auth/                   # getCurrentStaff, logOut, LogOutButton
│   ├── cases/                  # queues, stats, case view, composer, controls, requester panel, open a case
│   ├── accounts/               # account search, account page, suspend / terminate / reinstate dialogs
│   ├── audit/                  # audit log page and the AuditTable an account page reuses
│   ├── cars/                   # car search, car page, remove / restore dialogs, damage history, HostCars
│   ├── trips/                  # trip search, trip page (payment, inspections), cancel / goodwill dialogs, TripList
│   ├── claims/                 # claims queue, claim page, decide dialog, notes, ClaimList for car/trip/account pages
│   ├── earnings/               # a host's money (read-only): HostMoneyView on host pages, TripEarnings on trip/claim pages
│   ├── media/                  # photo uploads through the backend's Media module (copied from the main frontend)
│   └── macros/                 # macro list, create / edit / retire, MacroPicker for the composer
├── components/{ui,layout,providers,avatar}
├── lib/{api,auth,forms}, config/, store/, hooks/usePolling.ts
```

## Auth

- **Realm `staff`, client `carsharing-web`** (confidential, secret `KEYCLOAK_STAFF_CLIENT_SECRET`), code flow + PKCE,
  provider id `keycloak-staff`, callback `http://localhost:3001/api/auth/callback/keycloak-staff`. Staff accounts are
  created by an admin in Keycloak; there is no sign-up.
- **Keycloak is shared with the main app.** Keycloak's hostname (and the tokens' issuer) is
  `http://localhost:3000/auth`, served through the main frontend's rewrite, so run the main frontend too when you log
  in locally. Server-side calls (discovery, code exchange, refresh) go straight to `KEYCLOAK_INTERNAL_URL`
  (`lib/auth/keycloak.ts`). In production Keycloak has its own domain and both apps point at it.
- **Own cookie names** (`carsharing-staff.*`, `COOKIE_PREFIX` in `lib/auth/keycloak.ts`): browsers don't separate
  cookies by port, so with Auth.js's defaults the two apps on localhost would overwrite each other's session.
- **The first login links the agent:** the `jwt` callback calls `PUT /api/v1/admin/support/agents/me` once (idempotent)
  and keeps `agentId` in the session.
- **Log out** ends the Keycloak session (end-session endpoint with the id token) and comes back to the app.
- `proxy.ts` is not the security boundary: the API checks the issuer, the STAFF role and the audience on every call.
- Env: `NEXT_PUBLIC_API_BASE_URL`, `AUTH_SECRET` (its own, not the main app's), `AUTH_URL`, `KEYCLOAK_URL`,
  `KEYCLOAK_INTERNAL_URL`, `KEYCLOAK_CLIENT_ID`, `KEYCLOAK_STAFF_CLIENT_SECRET` (see `.env.example`).

## Cases (feature `cases`)

- **Queues** (`QueueView`, `useQueue`): one server action `getQueue` fans out over `GET /v1/admin/support/cases?queue=`
  and `GET /v1/admin/support/stats` (tiles: open by priority, overdue, unassigned, mine, satisfaction of the last 30
  days). Reloaded every 15 s while the tab is visible (`usePolling`). `CaseTable` sorts as the API returns it (most
  urgent first) and shows SLA due times (`formatDue`, overdue in red); its "Account" column carries an
  *Account suspended* / *Account closed* badge (`requesterAccountState`, `ACCOUNT_STATE`).
- **Case view** (`CaseDetail`, `useStaffCase`): `getCase` fans out over the case and its entries
  (`/cases/{id}/entries`, cursor `before`, `getOlderEntries`); reloaded every 5 s; entries merged by id. Laid out as a
  chat (Marko, 2026-12-08: "fix the chat interface"): the conversation fills the screen (`lg:h-[calc(100dvh-8rem)]`,
  the side panel scrolls on its own) with a header (back, subject, requester, topic, priority and status badges), the
  reply clock and appeal note under it, a `ScrollArea` that stays at the newest entry unless the agent scrolled up,
  and the composer always at the bottom. `entryThreadItems` adds day `Badge`s and groups bursts by author and kind;
  `EntryItem` draws the requester on the left (initials `Avatar`), our replies on the right in the brand colour,
  internal notes on the right in dashed amber with a lock, system lines centred; name above a burst, time under it.
- **Photos (support photos):** entries carry `photos` (`EntryPhoto`: `PROCESSING`, `READY`, `REJECTED`), shown above
  the text (`EntryPhotos`: grid, click opens the large one in a `Dialog`). The composer takes up to 10 photos (button
  or paste; `useImageUpload("PUBLIC")` from `features/media`, `ComposerPhotos` with spinners and remove) for replies
  and notes alike; sending waits for the uploads, and the text may be empty when photos go.
- **Composer** (`EntryComposer`, `useEntryComposer`): tabs "Reply to <name>" and "Internal note"; a reply also sets what
  happens next (`then`: pending, solved or open; default pending); Ctrl/⌘+Enter sends; `MacroPicker` inserts a saved
  reply. Replying to an unassigned case assigns it to the agent (backend). Notes only (`notesOnlyBecause`, reason
  shown) for internal cases and closed accounts (`canReachRequester`): the backend refuses replies to both.
- **Controls** (`CaseControls`): status (`AGENT_STATUSES`: open, pending, on hold, solved; never closed, only
  housekeeping closes; pending hidden when nobody can answer), priority (staff's choice stops the backend raising it
  for the trip day), assignee (`GET /v1/admin/support/agents`).
- **Requester panel** (`RequesterPanel`, `useRequesterPanel`): `GET /v1/admin/renters/{id}` or `/hosts/{id}` and the
  requester's other cases (`/cases?requesterKind=&requesterId=`), cached per requester in the store. Captioned
  "Requester" when the account opened the case and "About" when staff or the system did (`accountRole(origin)`).
- **Open a case** (`OpenCaseDialog`, `useOpenCaseForm`): staff open a case for a renter or host (`POST /cases`), as a
  conversation with them or as an internal case they never see.

## Accounts (feature `accounts`, support v6)

`GET /v1/admin/renters|hosts?q=&status=&page=` (name, email or id), `GET /{id}`, `POST /{id}/suspension`,
`/termination` (supervisors only; the button is hidden for others and the API refuses them), `/reinstatement`. A
restriction needs a reason and a statement of reasons (20–2000 characters) that the account holder gets by email with
a 6-month appeal deadline. Opened from a case (`Open account` in the requester panel) the page carries `?case=`, and
the actions send it as `X-Support-Case`, so the audit log ties them to the case. Appeals arrive as cases with topic
`APPEAL`; the case page warns the agent who took the decision (`restrictedBy`), and the API refuses their replies.

## Cars and trips (features `cars`, `trips`, support v6 slice 2)

- **Cars:** `GET /v1/admin/listings?q=&hostId=&status=&page=` (make, model, city or id), `GET /{id}`,
  `POST /{id}/removal` (reason and a statement of reasons, 20–2000 characters, emailed to the host with a link to ask
  us to look again) and `/restoration` (optional note; a car that was on the market comes back paused). The car page
  shows the removal, its trips (`TripList`), the cases about it (`RelatedCases`), its whole damage history
  (`/v1/admin/car-damages`) and, for supervisors, its staff history.
- **Trips:** `GET /v1/admin/bookings?bookingId=&renterId=&hostId=&listingId=&status=&page=` (latest pick-up first),
  one trip in one round trip (`getTrip`: the booking, `/v1/admin/trip-payments?bookingId=`,
  `/v1/admin/trip-inspections/{bookingId}`, agent names). Cancel a confirmed trip (`/cancellation`, staff-only reasons
  included; everything back to the renter, both emailed) and give a goodwill refund
  (`/v1/admin/trip-payments/{id}/goodwill-refunds`, up to what can still go back; `agentGoodwillLeft` says what an
  agent may give before a supervisor must; the API answers 403 above it). Inspections are compared photo by photo
  (`InspectionsCompare`).
- **From a case:** the case page links its trip and car with `?case=`, so actions there go to the audit log with the
  case. `OpenCaseDialog` takes a `preset` (account, topic, `listingId` or `bookingId`) for "Case with the renter /
  host" on a trip and "Case with the host" on a car. An account page lists a host's cars and anyone's trips.

## Damage claims (feature `claims`, support v6 slice 3)

- `GET /v1/admin/claims?status=` (tabs: `IN_REVIEW` "Needs a decision" first, `FILED`, `ACCEPTED`, `DECIDED`,
  `WITHDRAWN`, `ALL`; counts from `/stats`), or `listingId` / `bookingId` / `hostId` / `renterId` for `ClaimList` on
  the car, trip and account pages. The claim page shows the items with the host's photos and the damage reported at
  return, the renter's answer, the history with staff-only notes (`POST /{id}/notes`) and, while `IN_REVIEW`, "Decide"
  (`POST /{id}/decision`: amount 0..claimed, reason, a note both sides are emailed; final). No money moves from the
  console: the renter pays what they owe by card in the main app's Resolution centre (claims v2), and the claim shows
  it (`payment`, `ClaimPaymentBadge` on the page and in the queue).
- **The claim's support case (claims v2):** the backend opens an internal case for every claim and keeps it in step.
  The claim page lists it (`RelatedCases` with `{ claimId }`, `GET /v1/admin/support/cases?claimId=`) above all the
  trip's cases; the case page has a "Damage claim" card linking to `/claims/{claimId}?case=`.
- **Unpaid claims (claims v3):** the backend collects them (reminder, overdue at 7 days: the renter can't book,
  automatic charges of the card they booked with when they agreed at checkout, escalation at 14 days, the protection
  fund paying the host at 30). `ClaimPaymentBadge` shows "Overdue" (and "Host paid by protection fund"); the claim
  page's details add pay-by / overdue since, the automatic charge (tries, next, or "Not agreed at checkout"), the last
  failure, when it was escalated and when the fund paid the host, and the host's earning shows once covered. The
  claim's case asks for a decision when escalated; suspend the renter from their account with the reason "Unpaid
  damage claim" (`UNPAID_CLAIM`, renters only: `restrictionReasonsFor(kind)`).

## Earnings (feature `earnings`, read-only)

Balances' staff endpoints: `GET /v1/admin/balances/hosts/{hostId}` and `GET /v1/admin/balances/earnings?bookingId=`.
A host's account page shows "Earnings and payouts" (`HostMoneyView`: frozen alert, balance, payout account state,
earnings of trips and damage claims with fee, refunds and release day, payouts with attempts and failure); the trip
page shows the host's earnings from the trip and its claim, the claim page the claim's earning once paid
(`TripEarnings`). Staff change nothing here (goodwill refunds stay on the trip page); every read is in the audit log.

## Security deposits (security deposit v1)

The trip page shows the renter's security deposit below the payment (`DepositCard`, from
`GET /v1/admin/trip-deposits/{bookingId}`, fetched with the trip; none when the car asked for none): status, amount,
held until, release day, the claim it is kept for, what it paid and what went back. Read-only. A claim's details add
"From the deposit" (`ClaimPayment.fromDeposit`) and "not paid yet" uses `due`; a host's earning of kind `DEPOSIT` shows
as "Damage claim, from the deposit".

## Audit log (feature `audit`, supervisors)

`GET /v1/admin/audit-log` (filters staff member, kind CHANGE / VIEW / SEARCH, target id, case id; 25 per page). The
session carries the staff realm's roles (`session.roles`, read from the access token in `auth.ts`);
`getCurrentStaff().isSupervisor` decides what the console shows, the API decides what is allowed. An account page
shows supervisors that account's staff history (`AuditTable` with `targetId`).

## Macros (feature `macros`)

`GET|POST /v1/admin/support/macros`, `PUT /{id}`, `POST /{id}/retirement`. A macro has a title, a body and optionally a
topic; retired macros are kept (no deletes) but not offered in the picker.

## Not built yet

Real-time updates (polling is enough for a small team), keyboard shortcuts beyond Ctrl/⌘+Enter, bulk actions, views
per team, staff roles beyond STAFF and SUPERVISOR, attachments other than photos, a staff OTP
requirement (configure it in the staff realm before production).

## Commits and releases (CI/CD)

Design: `../peer-2-peer-car-sharing/docs/architecture/migration-step-12-kubernetes-v7-ci-cd-release-please-and-ghcr.md`.

- **Every commit message is a Conventional Commit** (`commitlint.config.mjs`, checked by `.github/workflows/ci.yml`):
  `feat` releases a minor version, `fix` / `perf` a patch, `feat!:` or a `BREAKING CHANGE:` footer a major; `docs`,
  `chore`, `refactor`, `build`, `ci`, `style`, `test` release nothing. The scope is the feature when it helps
  (`feat(support): photos in replies`). Local merge commits stay `Merge: <what>`.
- **CI** (`ci.yml`, pull requests and pushes to `main`): commit messages, `npm run lint`, `npm run build`.
- **Releases** (`release.yml`): release-please keeps a Release PR with the next version (`package.json`) and
  `CHANGELOG.md` (never edit those by hand); merging it tags `staff-v<version>`, builds the Dockerfile's image
  `ghcr.io/markok3/carsharing-staff:<version>` and `:<version>-<short sha>` and commits the second tag to the GitOps
  repository (`environments/local/images.yaml`, global.imageTags.staff), which Argo CD deploys. "Run workflow" builds
  the current version by hand.
