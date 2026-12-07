import type { JWT } from "next-auth/jwt";
import { serverEnv } from "@/config/serverEnv";
import { issuer, toInternalUrl } from "./keycloak";

/** Refresh this many seconds before the access token expires, so a request never reaches the API with a dead token. */
export const REFRESH_MARGIN_SECONDS = 30;

/** How long a refresh result is shared with other requests that still carry the old refresh token. */
const SHARE_RESULT_MS = 60_000;

/**
 * Refresh tokens rotate and are single-use (Keycloak: revokeRefreshToken, refreshTokenMaxReuse 0). The browser
 * often fires several requests at once with the same old cookie (prefetches, parallel navigations); they must all
 * get the same new tokens instead of each spending the old refresh token, or every request after the first would be
 * rejected as a reuse and log the person out. One app process shares results through this map; several instances
 * behind a load balancer would need a shared store (Redis) or sticky sessions.
 */
const inFlight = new Map<string, { result: Promise<JWT>; startedAt: number }>();

export function needsRefresh(token: JWT): boolean {
  return Date.now() >= (token.expiresAt - REFRESH_MARGIN_SECONDS) * 1000;
}

/**
 * Gets a new access token (and a new refresh token) from the staff realm. On failure (refresh token expired,
 * revoked or reused, session ended in Keycloak) the token comes back with `error: "RefreshTokenError"`, and the
 * session is treated as logged out.
 */
export function refreshAccessToken(token: JWT): Promise<JWT> {
  const refreshToken = token.refreshToken;
  if (!refreshToken) {
    return Promise.resolve({ ...token, error: "RefreshTokenError" });
  }
  const now = Date.now();
  for (const [key, entry] of inFlight) {
    if (now - entry.startedAt > SHARE_RESULT_MS) {
      inFlight.delete(key);
    }
  }
  const shared = inFlight.get(refreshToken);
  if (shared) {
    return shared.result.then((refreshed) => ({ ...token, ...pickTokens(refreshed) }));
  }
  const result = requestNewTokens(token, refreshToken);
  inFlight.set(refreshToken, { result, startedAt: now });
  return result;
}

function pickTokens(token: JWT): Partial<JWT> {
  const { accessToken, refreshToken, idToken, expiresAt, error } = token;
  return { accessToken, refreshToken, idToken, expiresAt, error };
}

async function requestNewTokens(token: JWT, refreshToken: string): Promise<JWT> {
  try {
    const response = await fetch(toInternalUrl(`${issuer()}/protocol/openid-connect/token`), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: serverEnv.keycloakClientId,
        client_secret: serverEnv.keycloakStaffClientSecret(),
        refresh_token: refreshToken,
      }),
      cache: "no-store",
    });
    const refreshed = await response.json();
    if (!response.ok) {
      throw refreshed;
    }
    return {
      ...token,
      accessToken: refreshed.access_token,
      refreshToken: refreshed.refresh_token ?? refreshToken,
      idToken: refreshed.id_token ?? token.idToken,
      expiresAt: Math.floor(Date.now() / 1000) + Number(refreshed.expires_in),
      error: undefined,
    };
  } catch (error) {
    console.warn("Could not refresh the staff access token; the session ends", error);
    return { ...token, error: "RefreshTokenError" };
  }
}
