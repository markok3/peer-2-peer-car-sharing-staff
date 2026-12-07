"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getToken } from "next-auth/jwt";
import { signOut } from "@/auth";
import { serverEnv } from "@/config/serverEnv";
import { issuer } from "@/lib/auth/keycloak";
import { COOKIE_NAME } from "@/lib/auth/sessionCookie";

/** Logs out of the console and of Keycloak (end-session with id_token_hint), then back to the login. */
export async function logOut() {
  const token = await getToken({
    req: { headers: await headers() },
    secret: process.env.AUTH_SECRET,
    secureCookie: serverEnv.appUrl.startsWith("https://"),
    cookieName: COOKIE_NAME,
    salt: COOKIE_NAME,
  });
  await signOut({ redirect: false });
  if (!token?.idToken) {
    redirect("/login");
  }
  const endSession = new URL(`${issuer()}/protocol/openid-connect/logout`);
  endSession.searchParams.set("id_token_hint", token.idToken);
  endSession.searchParams.set("post_logout_redirect_uri", `${serverEnv.appUrl}/`);
  redirect(endSession.toString());
}
