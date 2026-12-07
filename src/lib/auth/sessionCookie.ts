import type { NextRequest } from "next/server";
import { encode, getToken, type JWT } from "next-auth/jwt";
import { serverEnv } from "@/config/serverEnv";
import { COOKIE_PREFIX, SESSION_MAX_AGE_SECONDS } from "./keycloak";
import { needsRefresh, refreshAccessToken } from "./refreshAccessToken";

/** Same settings as the session cookie configured in auth.ts (its own name, see COOKIE_PREFIX). */
const SECURE = serverEnv.appUrl.startsWith("https://");
export const COOKIE_NAME = `${SECURE ? "__Secure-" : ""}${COOKIE_PREFIX}.session-token`;
const CHUNK_SIZE = 4096 - 160;
const COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", path: "/", secure: SECURE } as const;

export type ResponseCookie = { name: string; value: string; maxAge?: number } & typeof COOKIE_OPTIONS;

export type ProxySession = {
  /** The session after a refresh, or null when nobody is logged in (or the refresh failed). */
  token: JWT | null;
  /** Cookies the proxy must set on its response. */
  cookies: ResponseCookie[];
};

function sessionCookieNames(request: NextRequest): string[] {
  return request.cookies
    .getAll()
    .map((cookie) => cookie.name)
    .filter((name) => name === COOKIE_NAME || name.startsWith(`${COOKIE_NAME}.`));
}

/**
 * Runs in the proxy before every page render. If the access token is about to expire it is refreshed here, and
 * the new session cookie is written both to the response (for the browser) and to the request (so server
 * components rendering this same request already see the new tokens and don't refresh again; they cannot set
 * cookies themselves). When the refresh fails, the session cookie is removed: the person is logged out.
 */
export async function refreshSessionInProxy(request: NextRequest): Promise<ProxySession> {
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
    secureCookie: SECURE,
    cookieName: COOKIE_NAME,
    salt: COOKIE_NAME,
  });
  if (!token || !needsRefresh(token)) {
    return { token: token && !token.error ? token : null, cookies: [] };
  }

  const refreshed = await refreshAccessToken(token);
  const oldNames = sessionCookieNames(request);
  if (refreshed.error) {
    oldNames.forEach((name) => request.cookies.delete(name));
    return { token: null, cookies: oldNames.map((name) => ({ name, value: "", maxAge: 0, ...COOKIE_OPTIONS })) };
  }

  const value = await encode({
    token: refreshed,
    secret: process.env.AUTH_SECRET ?? "",
    salt: COOKIE_NAME,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  const chunkCount = Math.ceil(value.length / CHUNK_SIZE);
  const chunks =
    chunkCount === 1
      ? [{ name: COOKIE_NAME, value }]
      : Array.from({ length: chunkCount }, (_, i) => ({
          name: `${COOKIE_NAME}.${i}`,
          value: value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE),
        }));
  const newNames = new Set(chunks.map((chunk) => chunk.name));
  const stale = oldNames.filter((name) => !newNames.has(name));

  stale.forEach((name) => request.cookies.delete(name));
  chunks.forEach((chunk) => request.cookies.set(chunk.name, chunk.value));
  return {
    token: refreshed,
    cookies: [
      ...chunks.map((chunk) => ({ ...chunk, maxAge: SESSION_MAX_AGE_SECONDS, ...COOKIE_OPTIONS })),
      ...stale.map((name) => ({ name, value: "", maxAge: 0, ...COOKIE_OPTIONS })),
    ],
  };
}
