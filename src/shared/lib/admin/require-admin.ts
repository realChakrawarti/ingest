import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

import type { NextResponse } from "next/server";

import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { NxResponse } from "~/shared/lib/next/nx-response";
import AppErrorCodes from "~/shared/utils/app-error-codes";
import { Status } from "~/shared/utils/http-status";

import { ADMIN_HEADER } from "~/shared/lib/admin/admin-header";

/**
 * Admin routes authenticate ONLY against the ADMIN_AUTHORIZATION_CODE env var.
 * Firebase is intentionally not involved (see .changes/admin-route.md).
 * The expected code is never logged and never sent to the client bundle.
 */

export { ADMIN_HEADER };

function getExpectedCode() {
  const code = process.env.ADMIN_AUTHORIZATION_CODE;
  if (!code) {
    return null;
  }
  return code;
}

/** Timing-safe comparison via SHA-256 digests (avoids leaking length). */
function isMatchingCode(provided: string, expected: string) {
  const providedDigest = createHash("sha256").update(provided).digest();
  const expectedDigest = createHash("sha256").update(expected).digest();
  return timingSafeEqual(providedDigest, expectedDigest);
}

type RequireAdminSuccess = { ok: true };
type RequireAdminFailure = {
  ok: false;
  response: NextResponse<ApiResponse<null>>;
};

export function requireAdmin(
  request: NextRequest
): RequireAdminSuccess | RequireAdminFailure {
  const expected = getExpectedCode();
  // Fail closed if the env var is not configured.
  if (!expected) {
    return {
      ok: false,
      response: NxResponse.fail(
        "Admin access is not configured on this server.",
        {
          code: AppErrorCodes.ADMIN_UNAUTHORIZED,
          details: "ADMIN_AUTHORIZATION_CODE is not set.",
        },
        Status.InternalServerError
      ),
    };
  }

  const provided = request.headers.get(ADMIN_HEADER)?.trim();
  if (!provided || !isMatchingCode(provided, expected)) {
    return {
      ok: false,
      response: NxResponse.fail(
        "Invalid authorization code.",
        {
          code: AppErrorCodes.ADMIN_UNAUTHORIZED,
          details: "Invalid or missing admin authorization code.",
        },
        Status.Unauthorized
      ),
    };
  }

  return { ok: true };
}
