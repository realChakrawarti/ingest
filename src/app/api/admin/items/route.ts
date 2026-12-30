import type { NextRequest } from "next/server";

import { listAdminItems } from "~/shared/lib/admin/admin-items";
import { requireAdmin } from "~/shared/lib/admin/require-admin";
import { NxResponse } from "~/shared/lib/next/nx-response";
import AppErrorCodes from "~/shared/utils/app-error-codes";
import { Status } from "~/shared/utils/http-status";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request);
  if (!auth.ok) {
    return auth.response;
  }

  try {
    const items = await listAdminItems();
    return NxResponse.success("Admin items fetched.", items, Status.Ok);
  } catch {
    return NxResponse.fail(
      "Unable to fetch admin items.",
      {
        code: AppErrorCodes.ADMIN_FETCH_FAILED,
        details: "Failed to read feeds and picks from Firestore.",
      },
      Status.InternalServerError
    );
  }
}
