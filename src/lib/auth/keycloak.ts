import { serverEnv } from "@/config/serverEnv";

/** The only login: Keycloak realm `staff` (no sign-up; an admin creates staff accounts). */
export const PROVIDER_ID = "keycloak-staff";

export function issuer(): string {
  return `${serverEnv.keycloakUrl}/realms/staff`;
}

/**
 * Server-to-Keycloak calls (discovery, code exchange, refresh, keys) go straight to Keycloak. Only the address
 * changes: the issuer in the discovery document and in the tokens stays the public one (Keycloak's hostname).
 */
export function keycloakFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (input instanceof Request) {
    return fetch(new Request(toInternalUrl(input.url), input), init);
  }
  return fetch(toInternalUrl(input.toString()), init);
}

export function toInternalUrl(url: string): string {
  return url.startsWith(`${serverEnv.keycloakUrl}/`)
    ? serverEnv.keycloakInternalUrl + url.slice(serverEnv.keycloakUrl.length)
    : url;
}

/** Console session lifetime: a working day (the staff realm's SSO session). After that, log in again. */
export const SESSION_MAX_AGE_SECONDS = 10 * 60 * 60;

/**
 * Auth.js cookies get their own names: cookies are not separated by port, so on localhost the renter and host app
 * (3000) and this app (3001) would otherwise overwrite each other's session.
 */
export const COOKIE_PREFIX = "carsharing-staff";
