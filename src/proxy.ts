import { NextResponse, type NextRequest } from "next/server";
import { refreshSessionInProxy } from "@/lib/auth/sessionCookie";

/**
 * Runs before every page (Next.js 16 "proxy"). Every page of the console needs a staff login: without one the request
 * goes to /login and comes back afterwards. It also refreshes the access token shortly before it expires (a failed
 * refresh logs out). Not the security boundary: the API checks the token and the STAFF role on every call.
 */
export async function proxy(request: NextRequest) {
  const session = await refreshSessionInProxy(request);
  const { pathname, search } = request.nextUrl;

  let response: NextResponse;
  if (!session.token) {
    const login = new URL("/login", request.nextUrl.origin);
    login.searchParams.set("callbackUrl", `${pathname}${search}`);
    response = NextResponse.redirect(login);
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }
  session.cookies.forEach((cookie) => response.cookies.set(cookie));
  return response;
}

export const config = {
  // Every page, but not the login route, Auth.js's own routes, Next.js assets or static files.
  matcher: ["/((?!login|api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|txt)$).*)"],
};
