import type { ApiError } from "@/models/ApiError";

/**
 * What a server action that calls the API returns. Server actions cannot reject with a typed error (Next.js hides
 * thrown errors in production), so they resolve with either the data or the API's error, and thunks turn the error
 * into `rejectWithValue`.
 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

/** Resolves with the data or rejects with the {@link ApiError}: for thunks and hooks that call a server action. */
export async function unwrap<T>(result: Promise<ApiResult<T>>): Promise<T> {
  const settled = await result;
  if (settled.ok) {
    return settled.data;
  }
  throw settled.error;
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === "object" && value !== null && "status" in value && "message" in value;
}
