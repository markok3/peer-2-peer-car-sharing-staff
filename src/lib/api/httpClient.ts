import { env } from "@/config/env";
import type { ApiError } from "@/models/ApiError";

/**
 * Where this server reaches the API. Every call runs on the server (server actions), so in a container the address
 * is a run-time setting (API_INTERNAL_BASE_URL: the gateway's Service in Kubernetes). NEXT_PUBLIC_API_BASE_URL, which
 * a build fixes, is the fallback for `next dev`.
 */
const apiBaseUrl = (process.env.API_INTERNAL_BASE_URL ?? env.apiBaseUrl).replace(/\/+$/, "");

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Keycloak access token of the logged-in staff member. */
  accessToken?: string;
  /** The support case a staff action is taken for: sent as `X-Support-Case`, kept in the staff audit log. */
  caseId?: string;
  signal?: AbortSignal;
};

/**
 * Calls the Spring Boot API. Resolves with the parsed JSON body; rejects with an {@link ApiError}.
 * The access token goes in the Authorization header; the API derives the staff member from it.
 */
export async function httpClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }
  if (options.caseId) {
    headers["X-Support-Case"] = options.caseId;
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
      cache: "no-store",
    });
  } catch (cause) {
    throw { status: 0, error: "Network error", message: String(cause) } satisfies ApiError;
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as Partial<ApiError> | null;
    throw {
      status: response.status,
      error: body?.error ?? response.statusText,
      message: body?.message ?? response.statusText,
      fieldErrors: body?.fieldErrors,
      path: body?.path,
      timestamp: body?.timestamp,
    } satisfies ApiError;
  }
  return (response.status === 204 ? undefined : await response.json()) as T;
}
