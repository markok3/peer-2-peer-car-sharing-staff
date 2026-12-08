import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  /** What `auth()` returns. Holds no refresh or id token. */
  interface Session {
    /** The signed-in staff member as a support agent (the staff realm's `sub`). */
    agentId?: string;
    /** Keycloak access token for the Spring Boot API (Authorization: Bearer). */
    accessToken?: string;
    /** Set when the access token could not be refreshed: log in again. */
    error?: "RefreshTokenError";
    /** The staff realm's roles in the access token (`STAFF`, and `SUPERVISOR` for supervisors). */
    roles?: string[];
    user: DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  /** The encrypted session cookie. Only the server can read it. */
  interface JWT {
    agentId?: string;
    accessToken?: string;
    refreshToken?: string;
    idToken?: string;
    /** Access token expiry, in seconds since the epoch. */
    expiresAt: number;
    error?: "RefreshTokenError";
  }
}
