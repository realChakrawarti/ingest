import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";

import { z } from "zod";

import {
  deleteAdminItem,
  updateAdminItem,
} from "~/shared/lib/admin/admin-items";
import { requireAdmin } from "~/shared/lib/admin/require-admin";
import { NxResponse } from "~/shared/lib/next/nx-response";
import AppErrorCodes from "~/shared/utils/app-error-codes";
import { Status } from "~/shared/utils/http-status";

import type { AdminItemType } from "~/views/admin/types";

export const dynamic = "force-dynamic";

type ContextParams = {
  params: Promise<{
    type: string;
    id: string;
  }>;
};

const TypeSchema = z.enum(["feed", "pick"]);

const UpdateSchema = z.object({
  description: z.string().max(2000),
  isPublic: z.boolean(),
  title: z.string().trim().min(1).max(500),
});

function parseType(type: string): AdminItemType | null {
  const result = TypeSchema.safeParse(type);
  return result.success ? result.data : null;
}

function revalidatePublicPaths(type: AdminItemType, id: string) {
  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/explore/feeds");
  revalidatePath("/explore/picks");
  revalidatePath(type === "feed" ? `/f/${id}` : `/p/${id}`);
}

export async function PATCH(request: NextRequest, ctx: ContextParams) {
  const auth = requireAdmin(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { type: rawType, id } = await ctx.params;
  const type = parseType(rawType);
  if (!type || !id) {
    return NxResponse.fail(
      "Invalid item type.",
      {
        code: AppErrorCodes.ADMIN_INVALID_TYPE,
        details: 'Expected type to be "feed" or "pick".',
      },
      Status.BadRequest
    );
  }

  const body = await request.json().catch(() => null);
  const { success, data, error } = UpdateSchema.safeParse(body);
  if (!success) {
    return NxResponse.fail(
      "Invalid data provided.",
      {
        code: AppErrorCodes.INVALID_DATA_PROVIDED,
        details: error?.message ?? "Failed to parse request payload.",
      },
      Status.UnprocessableEntity
    );
  }

  try {
    const updated = await updateAdminItem(type, id, data);
    if (!updated) {
      return NxResponse.fail(
        "Item not found.",
        {
          code: AppErrorCodes.INVALID_FEED_ID,
          details: `No ${type} found with id ${id}.`,
        },
        Status.NotFound
      );
    }
    revalidatePublicPaths(type, id);
    return NxResponse.success("Item updated successfully.", {}, Status.Ok);
  } catch {
    return NxResponse.fail(
      "Unable to update the item.",
      {
        code: AppErrorCodes.ADMIN_UPDATE_FAILED,
        details: "Failed to update the document in Firestore.",
      },
      Status.InternalServerError
    );
  }
}

export async function DELETE(request: NextRequest, ctx: ContextParams) {
  const auth = requireAdmin(request);
  if (!auth.ok) {
    return auth.response;
  }

  const { type: rawType, id } = await ctx.params;
  const type = parseType(rawType);
  if (!type || !id) {
    return NxResponse.fail(
      "Invalid item type.",
      {
        code: AppErrorCodes.ADMIN_INVALID_TYPE,
        details: 'Expected type to be "feed" or "pick".',
      },
      Status.BadRequest
    );
  }

  try {
    const result = await deleteAdminItem(type, id);
    if (result.status === "not-found") {
      return NxResponse.fail(
        "Item not found.",
        {
          code: AppErrorCodes.INVALID_FEED_ID,
          details: `No ${type} found with id ${id}.`,
        },
        Status.NotFound
      );
    }
    revalidatePublicPaths(type, id);
    return NxResponse.success(
      result.warning ?? "Item deleted successfully.",
      {},
      Status.Ok
    );
  } catch {
    return NxResponse.fail(
      "Unable to delete the item.",
      {
        code: AppErrorCodes.ADMIN_DELETE_FAILED,
        details: "Failed to delete the document from Firestore.",
      },
      Status.InternalServerError
    );
  }
}