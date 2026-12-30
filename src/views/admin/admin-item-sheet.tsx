"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import {
  Check,
  Copy,
  Globe,
  Lock,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { AppIcons } from "~/shared/icons";

import type { AdminItem } from "./types";

import { adminFetch } from "./admin-fetch";
import AdminDeleteModal from "./admin-delete-modal";

import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Input } from "~/shared/ui/input";
import { Label } from "~/shared/ui/label";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "~/shared/ui/sheet";
import { Switch } from "~/shared/ui/switch";
import { Textarea } from "~/shared/ui/textarea";
import { toast } from "~/shared/ui/toast-manager";
import Spinner from "~/widgets/spinner";

const TypeIcon = ({ type }: { type: AdminItem["type"] }) => {
  const Icon = AppIcons[type];
  return <Icon className="size-3" />;
};

function CopyValue({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable — no-op.
    }
  };
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground text-xs">{label}:</span>
      <button
        type="button"
        onClick={copy}
        title={value}
        aria-label={`Copy ${label} (${value})`}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 rounded-sm font-mono text-xs transition-colors"
      >
        <span className="max-w-52 truncate">{value}</span>
        {copied ? (
          <Check className="text-primary size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

type AdminItemSheetProps = {
  item: AdminItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: (id: string, type: AdminItem["type"], patch: {
    title: string;
    description: string;
    isPublic: boolean;
  }) => void;
  onDeleted: (id: string, type: AdminItem["type"]) => void;
};

export default function AdminItemSheet({
  item,
  open,
  onOpenChange,
  onUpdated,
  onDeleted,
}: AdminItemSheetProps) {
  if (!item) {
    return null;
  }
  // Keying the form by id resets form state when another item is opened.
  return (
    <AdminItemSheetForm
      key={`${item.type}:${item.id}`}
      item={item}
      open={open}
      onOpenChange={onOpenChange}
      onUpdated={onUpdated}
      onDeleted={onDeleted}
    />
  );
}

function AdminItemSheetForm({
  item,
  open,
  onOpenChange,
  onUpdated,
  onDeleted,
}: AdminItemSheetProps & { item: AdminItem }) {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [isPublic, setIsPublic] = useState(item.isPublic);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const trimmedTitle = title.trim();
  const isDirty =
    trimmedTitle !== item.title ||
    description.trim() !== item.description ||
    isPublic !== item.isPublic;
  const canSave = isDirty && trimmedTitle.length > 0 && !isSaving;

  const handleUpdate = async () => {
    if (!canSave) {
      return;
    }
    setIsSaving(true);
    const payload = { description: description.trim(), isPublic, title: trimmedTitle };
    try {
      const res = await adminFetch<Record<string, never>>(
        `/admin/items/${item.type}/${item.id}`,
        {
          body: JSON.stringify(payload),
          headers: { "Content-Type": "application/json" },
          method: "PATCH",
        }
      );

      if (res.ok) {
        toast(`${item.type === "feed" ? "Feed" : "Pick"} updated.`);
        onUpdated(item.id, item.type, payload);
        return;
      }
      toast(res.body?.message ?? "Failed to update the item.", {
        description: res.body?.error?.details ?? undefined,
      });
    } catch {
      toast("Failed to update the item.", {
        description: "Network error — please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await adminFetch<Record<string, never>>(
        `/admin/items/${item.type}/${item.id}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        toast(res.body?.message ?? "Item deleted.");
        setIsDeleteOpen(false);
        onOpenChange(false);
        onDeleted(item.id, item.type);
        return;
      }
      toast(res.body?.message ?? "Failed to delete the item.", {
        description: res.body?.error?.details ?? undefined,
      });
    } catch {
      toast("Failed to delete the item.", {
        description: "Network error — please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // TODO(admin-refresh): wire this to the feed refresh pipeline.
  // Intentionally a UI-only stub — the integration is handled manually.
  const handleForceRefresh = () => {
    toast("Force refresh isn’t wired up yet.", {
      description: "This button is a placeholder for the upcoming integration.",
    });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
          <SheetHeader className="border-b p-6 pb-4">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1 font-normal capitalize">
                <TypeIcon type={item.type} />
                {item.type}
              </Badge>
              <span className="text-muted-foreground text-xs">
                {item.isPublic ? "Public" : "Private"}
              </span>
            </div>
            <SheetTitle className="truncate" title={item.title}>
              Edit {item.type}
            </SheetTitle>
            <div className="flex flex-col gap-1">
              <CopyValue
                label={item.type === "feed" ? "Feed ID" : "Pick ID"}
                value={item.id}
              />
              <CopyValue label="Owner ID" value={item.userId} />
            </div>
          </SheetHeader>

          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            <Field label="Title" htmlFor="admin-item-title">
              <Input
                id="admin-item-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Title"
                autoComplete="off"
              />
            </Field>

            <Field label="Description" htmlFor="admin-item-description">
              <Textarea
                id="admin-item-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Description"
                rows={4}
              />
            </Field>

            <div className="flex items-center justify-between gap-4 rounded-md border p-3">
              <div className="flex items-start gap-2">
                {isPublic ? (
                  <Globe className="text-primary mt-0.5 size-4" />
                ) : (
                  <Lock className="text-muted-foreground mt-0.5 size-4" />
                )}
                <div>
                  <p className="text-sm font-medium">Visibility</p>
                  <p className="text-muted-foreground text-xs">
                    {isPublic
                      ? "Public — visible to everyone"
                      : "Private — only visible to the owner"}
                  </p>
                </div>
              </div>
              <Switch
                checked={isPublic}
                onCheckedChange={(checked) => setIsPublic(checked)}
                aria-label="Toggle visibility"
              />
            </div>

            {item.type === "feed" ? (
              <Button
                variant="outline"
                className="w-full"
                onClick={handleForceRefresh}
              >
                <RefreshCw className="size-4" />
                Force refresh feed
              </Button>
            ) : null}
          </div>

          <SheetFooter className="flex-row items-center justify-between gap-2 border-t p-4">
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => setIsDeleteOpen(true)}
              disabled={isSaving || isDeleting}
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
            <Button onClick={handleUpdate} disabled={!canSave}>
              {isSaving ? <Spinner label="Saving..." /> : "Update"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AdminDeleteModal
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        type={item.type}
        title={item.title}
        isDeleting={isDeleting}
        onConfirm={handleDelete}
      />
    </>
  );
}
