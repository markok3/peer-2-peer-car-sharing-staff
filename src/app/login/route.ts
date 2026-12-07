import type { NextRequest } from "next/server";
import { signIn } from "@/auth";
import { PROVIDER_ID } from "@/lib/auth/keycloak";

/** Only same-site paths after login, never another origin. */
function safePath(path: string | null): string {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : "/";
}

/**
 * GET /login: there is no login form in this app. It starts the OpenID Connect login (code flow with PKCE) against
 * the staff realm, whose page is the "Back office" side of our Keycloak theme, and comes back to `callbackUrl`.
 */
export async function GET(request: NextRequest) {
  await signIn(PROVIDER_ID, { redirectTo: safePath(request.nextUrl.searchParams.get("callbackUrl")) });
}
