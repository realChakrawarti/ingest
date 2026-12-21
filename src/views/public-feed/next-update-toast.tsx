"use client";

import { useEffect } from "react";

import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";
import { getTimeDifference } from "~/shared/utils/time-diff";

function showNextUpdateToast(nextUpdate: string, feedTitle: string) {
  const [when, updateString] = getTimeDifference({
    value: nextUpdate,
    nearest: false,
    suffixEnabled: true,
    limitMonth: false,
  });

  if (when < 0) {
    toast(
      feedTitle ? (
        <>
          A new version of <HighlightText>{feedTitle}</HighlightText> is
          available.
        </>
      ) : (
        "You are currently viewing an older version."
      ),
      {
        action: {
          label: "Refresh",
          onClick: () => window.location.reload(),
        },
        description: (
          <p className="text-muted-foreground">
            A new version of the feed is available. Please refresh the page.
          </p>
        ),
        duration: 10_000,
      }
    );
    return;
  }

  toast(
    feedTitle ? (
      <>
        <HighlightText>{feedTitle}</HighlightText> is up to date.
      </>
    ) : (
      "Feed is up-to-date."
    ),
    {
      description: (
        <p className="text-muted-foreground">Next update: {updateString}</p>
      ),
    }
  );
}

export default function NextUpdateToast({
  feedTitle,
  nextUpdate,
}: {
  feedTitle: string;
  nextUpdate: string | undefined;
}) {
  // nextUpdate arrives from the server per page load and can change on
  // client-side navigation between feeds, so the notification intentionally
  // runs after commit via an effect rather than from a user event.
  useEffect(() => {
    if (nextUpdate) {
      showNextUpdateToast(nextUpdate, feedTitle);
    }
  }, [feedTitle, nextUpdate]);

  return null;
}