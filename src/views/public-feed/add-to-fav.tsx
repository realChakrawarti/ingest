"use client";

import { PinIcon, PinOffIcon } from "lucide-react";

import { useLiveQuery } from "dexie-react-hooks";

import { indexedDB } from "~/shared/lib/api/dexie";
import { Button } from "~/shared/ui/button";
import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";

export default function AddToFavorites({
  feedId,
  feedTitle,
  feedDescription,
}: {
  feedId: string;
  feedTitle: string;
  feedDescription: string;
}) {
  const pinnedFeeds =
    useLiveQuery(() => indexedDB["favorites"].toArray(), []) ?? [];
  const isPinned = pinnedFeeds.some((feed) => feed.id === feedId);

  const togglePinned = async () => {
    if (isPinned) {
      toast(
        <>
          <HighlightText>{feedTitle}</HighlightText> unpinned successfully.
        </>
      );

      await indexedDB["favorites"].delete(feedId);
    } else {
      const pinnedFeed = {
        description: feedDescription,
        id: feedId,
        title: feedTitle,
      };
      await indexedDB["favorites"].add(pinnedFeed);
      toast(
        <>
          <HighlightText>{feedTitle}</HighlightText> pinned successfully.
        </>
      );
    }
  };

  const Icon = isPinned ? PinOffIcon : PinIcon;

  return (
    <Button variant="outline" onClick={togglePinned}>
      <Icon data-icon="inline-start" />
      {isPinned ? "Unpin feed" : "Pin feed"}
    </Button>
  );
}