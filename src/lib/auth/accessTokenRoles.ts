/** The staff realm role of supervisors (backend `shared.security.StaffRoles.SUPERVISOR`). */
export const SUPERVISOR = "SUPERVISOR";

/**
 * The realm roles in a Keycloak access token (`realm_access.roles`). Only to decide what the console shows: the token
 * came straight from Keycloak to this server, and the API checks the roles again on every request.
 */
export function accessTokenRoles(accessToken: string | undefined): string[] {
  const payload = accessToken?.split(".")[1];
  if (!payload) {
    return [];
  }
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      realm_access?: { roles?: unknown };
    };
    const roles = claims.realm_access?.roles;
    return Array.isArray(roles) ? roles.filter((role): role is string => typeof role === "string") : [];
  } catch {
    return [];
  }
}
