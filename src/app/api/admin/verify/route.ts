import type { NextRequest } from "next/server";

import { requireAdmin } from "~/shared/lib/admin/require-admin";
import { NxResponse } from "~/shared/lib/next/nx-response";
import { Status } from "~/shared/utils/http-status";

export const dynamic = "force-dynamic";

/** Naive per-IP throttle. Best-effort only (per server instance). */
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const attempts = new Map<string, { count: number; resetAt: number }>();

function getClientKey(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim();
  return ip ?? "unknown";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_ATTEMPTS;
}

export async function POST(request: NextRequest) {
  if (isRateLimited(getClientKey(request))) {
    return NxResponse.fail(
      "Too many attempts. Please try again later.",
      {
        code: "ADMIN_RATE_LIMITED",
        details: "Too many authorization attempts from this address.",
      },
      Status.TooManyRequests
    );
  }

  const auth = requireAdmin(request);
  if (!auth.ok) {
    return auth.response;
  }

  return NxResponse.success("Authorization code accepted.", {}, Status.Ok);
}
