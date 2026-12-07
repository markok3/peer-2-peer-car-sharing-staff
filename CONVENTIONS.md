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
│   ├── login/route.ts          # Starts the Keycloak login (staff realm)
│   └── api/auth/[...nextauth]/ # Auth.js callbacks
├── auth.ts                     # NextAuth: one Keycloak provider (keycloak-staff), own cookie names
├── proxy.ts                    # Every page needs a staff login; refreshes the access token
├── features/
│   ├── auth/                   # getCurrentStaff, logOut, LogOutButton
│   ├── cases/                  # queues, stats, case view, composer, controls, requester panel, open a case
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
  (`/cases/{id}/entries`, cursor `before`, `getOlderEntries`); reloaded every 5 s; entries merged by id. Public replies
  and internal notes look different (`EntryItem`: notes in amber with a lock).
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

## Macros (feature `macros`)

`GET|POST /v1/admin/support/macros`, `PUT /{id}`, `POST /{id}/retirement`. A macro has a title, a body and optionally a
topic; retired macros are kept (no deletes) but not offered in the picker.

## Not built yet

Real-time updates (polling is enough for a small team), keyboard shortcuts beyond Ctrl/⌘+Enter, bulk actions, views
per team, staff roles inside the console (every staff account can do everything), attachments in replies, a staff OTP
requirement (configure it in the staff realm before production).
