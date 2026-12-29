"use client";

import { type ChangeEvent, type SubmitEvent, useState } from "react";
import { Loader2, PlusIcon } from "lucide-react";

import useSWRMutation from "swr/mutation";

import { useConfetti } from "~/shared/hooks/use-confetti";
import fetchApi from "~/shared/lib/api/fetch";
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
import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";

import { useMetaValidate } from "~/widgets/use-meta-validate";

// TODO: Consider using reducer to handle state updates, revalidate and show notification

type CreateEntityDialogProps = {
  disabled: boolean;
  endpoint: "/feeds" | "/picks";
  triggerLabel: string;
  dialogTitle: string;
  publicLabel: string;
  publicDescription: string;
  failureMessage: string;
  revalidate: () => unknown;
};

export default function CreateEntityDialog({
  disabled,
  endpoint,
  triggerLabel,
  dialogTitle,
  publicLabel,
  publicDescription,
  failureMessage,
  revalidate,
}: CreateEntityDialogProps) {
  const { meta, metaError, handleOnChange, submitDisabled, resetState } =
    useMetaValidate({ isPublic: true });

  const triggerConfetti = useConfetti();

  const [open, setOpen] = useState(false);

  const { isMutating: isSubmitting, trigger: createNewEntity } = useSWRMutation(
    endpoint,
    (url: string) =>
      fetchApi(url as "/feeds" | "/picks", {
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
        toast(
          <>
            Unable to create <HighlightText>{meta.title}</HighlightText>.{" "}
            {error.message || failureMessage}
          </>
        );
      },
      onSuccess() {
        revalidate();
        toast(
          <>
            <HighlightText>{meta.title}</HighlightText> created successfully.
          </>
        );
        resetState();
        setOpen(false);
        triggerConfetti();
      },
    }
  );

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    createNewEntity();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button disabled={disabled}>
            <span className="flex items-center gap-1">
              <PlusIcon size={24} />
              {triggerLabel}
            </span>
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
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
              <p className="text-validation-foreground text-sm">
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
              <p className="text-validation-foreground text-sm">
                {metaError.description}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between space-y-2 pt-2">
            <div className="flex flex-col gap-1">
              <Label htmlFor="visibility" className="text-sm font-medium">
                {publicLabel}
              </Label>
              <p className="text-muted-foreground text-xs">
                {publicDescription}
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