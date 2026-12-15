import type { KeyedMutator } from "swr";

import type { ZFeedByUser } from "~/entities/feeds/models";

import type { ApiResponse } from "~/shared/lib/next/nx-response";

import CreateEntityDialog from "./create-entity-dialog";

interface CreateFeedDialogProps {
  disabled: boolean;
  revalidateFeeds: KeyedMutator<ApiResponse<ZFeedByUser[]>>;
}

export default function CreateFeedDialog({
  revalidateFeeds,
  disabled,
}: CreateFeedDialogProps) {
  return (
    <CreateEntityDialog
      disabled={disabled}
      endpoint="/feeds"
      triggerLabel="Feed"
      dialogTitle="Add feed"
      publicLabel="Public Feed"
      publicDescription="Make this feed visible to everyone"
      failureMessage="Failed to create feed."
      revalidate={revalidateFeeds}
    />
  );
}
