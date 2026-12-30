"use client";

import type { AdminItemType } from "./types";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/shared/ui/alert-dialog";
import Spinner from "~/widgets/spinner";

type AdminDeleteModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: AdminItemType;
  title: string;
  isDeleting?: boolean;
  onConfirm: () => void;
};

export default function AdminDeleteModal({
  open,
  onOpenChange,
  type,
  title,
  isDeleting = false,
  onConfirm,
}: AdminDeleteModalProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this {type}?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete{" "}
            <span className="text-foreground font-medium">{title}</span> and its
            link from the owner&apos;s account. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting ? <Spinner label="Deleting..." /> : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
