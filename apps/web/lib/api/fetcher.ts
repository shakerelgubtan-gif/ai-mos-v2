/**
 * Thin wrapper around native `fetch` that injects the Supabase JWT
 * from the current browser session into the Authorization header.
 *
 * Automatically handles 401/403 by redirecting to login and
 * extracts human-readable error messages from FastAPI responses.
 */
import { createClient } from "@/lib/supabase/client";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function authFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  const res = await fetch(input, {
    ...init,
    headers,
  });

  // Handle auth failures gracefully
  if (res.status === 401 || res.status === 403) {
    await supabase.auth.signOut();
    window.location.href = "/en/login";
    throw new ApiError("Session expired. Please sign in again.", res.status);
  }

  return res;
}

/**
 * Parse a FastAPI-style error response and return a typed Error.
 */
export async function parseApiError(res: Response, fallback: string): Promise<ApiError> {
  try {
    const data = (await res.json()) as { detail?: string };
    if (data?.detail) return new ApiError(data.detail, res.status);
  } catch {
    // ignore — response body is not JSON
  }
  return new ApiError(`${fallback} (${res.status})`, res.status);
}
