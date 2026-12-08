import "server-only";
import { auth } from "@/auth";
import type { ApiError } from "@/models/ApiError";
import type { ApiResult } from "./apiResult";
import { httpClient } from "./httpClient";

type ServerRequest = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** The support case this action is taken for (staff audit log). */
  caseId?: string;
};

/**
 * Calls the API as the logged-in staff member, from server code (server actions). The access token stays on the
 * server: it is read from the session cookie here and never reaches the browser.
 */
export async function callApi<T>(path: string, request: ServerRequest = {}): Promise<ApiResult<T>> {
  const session = await auth();
  if (!session?.accessToken || session.error) {
    return { ok: false, error: { status: 401, error: "Unauthorized", message: "Please log in again." } };
  }
  try {
    const data = await httpClient<T>(path, { ...request, accessToken: session.accessToken });
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: error as ApiError };
  }
}
