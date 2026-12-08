import NextAuth, { customFetch } from "next-auth";
import Keycloak from "next-auth/providers/keycloak";
import { serverEnv } from "@/config/serverEnv";
import { COOKIE_PREFIX, issuer, keycloakFetch, PROVIDER_ID, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/keycloak";
import { accessTokenRoles } from "@/lib/auth/accessTokenRoles";
import { linkAgent } from "@/lib/auth/linkAgent";
import { needsRefresh, refreshAccessToken } from "@/lib/auth/refreshAccessToken";

/**
 * Staff login with Keycloak (Auth.js / NextAuth v5): realm `staff` only, Authorization Code flow with PKCE, the code
 * exchanged here on the server. Tokens live only in the encrypted, httpOnly session cookie; the browser's session
 * object carries no refresh or id token.
 */

const secure = serverEnv.appUrl.startsWith("https://");
const cookie = (name: string, httpOnly = true) => ({
  name: `${secure ? "__Secure-" : ""}${COOKIE_PREFIX}.${name}`,
  options: { httpOnly, sameSite: "lax" as const, path: "/", secure },
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
  // Own cookie names, so the renter and host app on the same host never overwrites this session (see COOKIE_PREFIX).
  cookies: {
    sessionToken: cookie("session-token"),
    callbackUrl: cookie("callback-url"),
    csrfToken: cookie("csrf-token"),
    pkceCodeVerifier: cookie("pkce.code_verifier"),
    state: cookie("state"),
    nonce: cookie("nonce"),
  },
  providers: [
    Keycloak({
      id: PROVIDER_ID,
      name: "Staff",
      clientId: serverEnv.keycloakClientId,
      clientSecret: serverEnv.keycloakStaffClientSecret(),
      issuer: issuer(),
      [customFetch]: keycloakFetch,
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, account }) {
      // First request after the login: keep the tokens and make the staff member known to Support as an agent.
      if (account) {
        const agent = account.access_token
          ? await linkAgent(account.access_token).catch((error) => {
              console.warn("Could not link the staff login to a support agent", error);
              return null;
            })
          : null;
        return {
          ...token,
          agentId: agent?.id ?? token.sub,
          name: agent?.displayName ?? token.name,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          idToken: account.id_token,
          expiresAt: account.expires_at ?? Math.floor(Date.now() / 1000) + 300,
          error: undefined,
        };
      }
      // Normally the proxy has already refreshed the token (src/proxy.ts); this covers route handlers and actions.
      if (!needsRefresh(token)) {
        return token;
      }
      return refreshAccessToken(token);
    },
    session({ session, token }) {
      session.agentId = token.agentId;
      session.accessToken = token.accessToken;
      session.error = token.error;
      session.roles = accessTokenRoles(token.accessToken);
      return session;
    },
  },
});
