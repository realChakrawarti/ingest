import type { KeyedMutator } from "swr";

import type { ApiResponse } from "~/shared/lib/next/nx-response";

import CreateEntityDialog from "./create-entity-dialog";

interface CreatePickDialogProps {
  disabled: boolean;
  revalidatePicks: KeyedMutator<ApiResponse>;
}

// TODO: Consider using reducer to handle state updates, revalidate and show notification
export default function CreatePickDialog({
  revalidatePicks,
  disabled,
}: CreatePickDialogProps) {
  return (
    <CreateEntityDialog
      disabled={disabled}
      endpoint="/picks"
      triggerLabel="Pick"
      dialogTitle="Add pick"
      publicLabel="Public Pick"
      publicDescription="Make this pick visible to everyone"
      failureMessage="Failed to create pick."
      revalidate={revalidatePicks}
    />
  );
}
