import type { KeyedMutator } from "swr";

import { type ChangeEvent, type SubmitEvent, useState } from "react";
import { Loader2, PlusIcon } from "lucide-react";

import { toast } from "~/shared/ui/toast";
import useSWRMutation from "swr/mutation";

import { useConfetti } from "~/shared/hooks/use-confetti";
import fetchApi from "~/shared/lib/api/fetch";
import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { Button } from "~/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/shared/ui/dialog";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import { Switch } from "~/shared/ui/switch";

import { useMetaValidate } from "~/widgets/use-meta-validate";

interface CreatePickDialogProps {
  disabled: boolean;
  revalidatePicks: KeyedMutator<ApiResponse>;
}

// TODO: Consider using reducer to handle state updates, revalidate and show notification
export default function CreatePickDialog({
  revalidatePicks,
  disabled,
}: CreatePickDialogProps) {
  const { meta, metaError, handleOnChange, submitDisabled, resetState } =
    useMetaValidate({ isPublic: true });

  const triggerConfetti = useConfetti();

  const [open, setOpen] = useState(false);

  const { isMutating: isSubmitting, trigger: createNewPick } = useSWRMutation(
    "/picks",
    (url) =>
      fetchApi(url, {
        body: JSON.stringify({
          description: meta.description,
          isPublic: meta.isPublic,
          title: meta.title,
        }),
        method: "POST",
      }),
    {
      async onError(err) {
        const error = await err.cause;
        toast(error.message || "Failed to create pick.");
      },
      onSuccess(data) {
        revalidatePicks();
        toast(data.message);
        resetState();
        setOpen(false);
        triggerConfetti();
      },
    }
  );

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    createNewPick();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button disabled={disabled}>
            <span className="flex items-center gap-1">
              <PlusIcon size={24} />
              Pick
            </span>
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add pick</DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={meta.title}
              name="title"
              onChange={handleOnChange}
            />
            {metaError.title ? (
              <p className="text-sm text-[hsl(var(--primary))]">
                {metaError.title}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={meta.description}
              name="description"
              onChange={handleOnChange}
            />
            {metaError.description ? (
              <p className="text-sm text-[hsl(var(--primary))]">
                {metaError.description}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between space-y-2 pt-2">
            <div className="flex flex-col gap-1">
              <Label htmlFor="visibility" className="text-sm font-medium">
                Public Pick
              </Label>
              <p className="text-muted-foreground text-xs">
                Make this pick visible to everyone
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="visibility"
                checked={meta.isPublic}
                onCheckedChange={(data) => {
                  const fakeEvent = {
                    target: {
                      name: "isPublic",
                      value: data,
                    },
                  } as unknown as ChangeEvent<HTMLInputElement>;

                  return handleOnChange(fakeEvent);
                }}
                className="data-unchecked:bg-input data-checked:bg-[#A81434]"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              disabled={Boolean(submitDisabled) || isSubmitting}
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating…
                </>
              ) : (
                "Create"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}