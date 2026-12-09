# Car sharing staff console

The support console for platform staff: case queues, the conversation with a renter or host, internal notes, saved
replies (macros) and the requester's account at a glance. Next.js + TypeScript, shadcn/ui, Tailwind, Redux Toolkit.
Renters and hosts ask for help in the main app (`../peer-2-peer-car-sharing-frontend`); staff answer here.

Project rules: [CONVENTIONS.md](CONVENTIONS.md).

## Run locally

1. Start the backend's Docker services and the API (`../peer-2-peer-car-sharing`, see its README), API on :8080.
2. Start the renter and host app (`../peer-2-peer-car-sharing-frontend`, `npm run dev`, :3000). Locally Keycloak is
   served under its origin (`http://localhost:3000/auth`), so the staff login pages need it running.
3. Point the staff realm's login client at this app once (a Keycloak that imported its realms before this app existed
   still redirects to :3000):

   ```bash
   ../peer-2-peer-car-sharing/scripts/keycloak-staff-app.sh
   ```

4. Configure and start this app:

   ```bash
   cp .env.example .env.local   # then set AUTH_SECRET: npx auth secret
   npm install
   npm run dev                  # http://localhost:3001
   ```

Log in with a staff account of the `staff` realm (seeded locally: `admin@example.com`, see the backend's realm file).

## Run in the local Kubernetes cluster

The `charts/staff` chart of the gitops repository (`../peer-2-peer-car-sharing-gitops`) runs this app as the image `carsharing/staff` (`Dockerfile`, standalone
server on 3001) on its own address, `global.staffPublicUrl` (locally http://staff.localhost:8070). Nothing about the
cluster is built into the image: the chart gives it `API_INTERNAL_BASE_URL` (the gateway), Keycloak's addresses,
`AUTH_URL` and the secrets at run time. Build it with `docker build -t carsharing/staff .`; the gitops
repository's README has the rest (Argo CD deploys from it).

## Check a change

```bash
npm run lint && npx tsc --noEmit && npm run build
```

There are no tests in this project.

## Production notes

- Give the console its own domain (for example `staff.example.com`) and, if possible, keep it behind a VPN or an IP
  allow-list. Set `AUTH_URL` to that domain and add its callback
  (`https://staff.example.com/api/auth/callback/keycloak-staff`), web origin and post-logout URL to the staff realm's
  `carsharing-web` client.
- Require a one-time code (OTP) for every staff login in the staff realm.
- Use its own `AUTH_SECRET`, never the main app's.
- Set the backend's `STAFF_APP_URL` to this app's URL (links in the support team's urgent-case emails).
