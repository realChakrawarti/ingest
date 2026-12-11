import type { ReactNode } from "react";
import { Trash2Icon } from "lucide-react";

import { Button } from "~/shared/ui/button";

import { DeleteModal } from "~/widgets/delete-modal";
import { OutLink } from "~/widgets/out-link";

export function FeedItemIdentity({
  imageUrl,
  imageAlt,
  href,
  title,
}: {
  imageUrl?: string | null;
  imageAlt?: string | null;
  href?: string | null;
  title: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2">
      {imageUrl ? (
        <img src={imageUrl} alt={imageAlt ?? ""} className="size-6 rounded-lg" />
      ) : null}
      {href ? (
        <OutLink href={href}>
          <p>{title}</p>
        </OutLink>
      ) : (
        <p>{title}</p>
      )}
    </div>
  );
}

export function FeedItemDeleteButton({
  itemTitle,
  itemKind,
  onDelete,
}: {
  itemTitle: ReactNode;
  itemKind: string;
  onDelete: () => void;
}) {
  return (
    <DeleteModal
      label={
        <>
          This action cannot be undone. This will permanently remove{" "}
          <span className="text-primary">{itemTitle}</span> {itemKind} from
          the feed?
        </>
      }
      onDelete={onDelete}
    >
      <Button variant="outline">
        <Trash2Icon
          size={24}
          className="cursor-pointer text-red-700 hover:text-red-500"
        />
      </Button>
    </DeleteModal>
  );
}
