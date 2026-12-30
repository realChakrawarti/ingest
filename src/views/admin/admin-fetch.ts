"use client";

import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { ADMIN_HEADER } from "~/shared/lib/admin/admin-header";

import { getAdminCode, lockAdmin } from "./use-admin-session";

export type AdminFetchResult<T> = {
  ok: boolean;
  status: number;
  body: ApiResponse<T> | null;
};

/** The admin API always returns its NxResponse envelope (even for errors). */
async function parseBody<T>(
  response: Response
): Promise<ApiResponse<T> | null> {
  try {
    return (await response.json()) as ApiResponse<T>;
  } catch {
    return null;
  }
}

/**
 * fetch wrapper for /api/admin/* — attaches the sessionStorage code and
 * drops the local session (bounce to the gate) on 401 responses.
 */
export async function adminFetch<T = unknown>(
  path: `/admin${string}`,
  options: RequestInit = {}
): Promise<AdminFetchResult<T>> {
  const code = getAdminCode();
  const headers = new Headers(options.headers);
  if (code) {
    headers.set(ADMIN_HEADER, code);
  }

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`,
    {
      ...options,
      headers,
    }
  );

  // fetch() resolves on HTTP 4xx/5xx — the status is always consulted
  // before the body is consumed. Error envelopes carry `message`/`error`
  // for callers to surface; they are never treated as success.
  if (!response.ok) {
    const body = await parseBody<T>(response);
    if (response.status === 401) {
      // Expired/rotated code — drop the local session back to the gate.
      lockAdmin();
    }
    return { body, ok: false, status: response.status };
  }

  const body = await parseBody<T>(response);
  return { body, ok: true, status: response.status };
}
