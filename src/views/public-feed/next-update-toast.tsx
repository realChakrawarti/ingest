"use client";

import { useEffect } from "react";

import { toast } from "~/shared/ui/toast-manager";
import { getTimeDifference } from "~/shared/utils/time-diff";

function showNextUpdateToast(nextUpdate: string) {
  const [when, updateString] = getTimeDifference({
    value: nextUpdate,
    nearest: false,
    suffixEnabled: true,
    limitMonth: false,
  });

  if (when < 0) {
    toast("You are currently viewing an older version.", {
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
    });
    return;
  }

  toast("Feed is up-to-date.", {
    description: (
      <p className="text-muted-foreground">Next update: {updateString}</p>
    ),
  });
}

export default function NextUpdateToast({
  nextUpdate,
}: {
  nextUpdate: string | undefined;
}) {
  // nextUpdate arrives from the server per page load and can change on
  // client-side navigation between feeds, so the notification intentionally
  // runs after commit via an effect rather than from a user event.
  useEffect(() => {
    if (nextUpdate) {
      showNextUpdateToast(nextUpdate);
    }
  }, [nextUpdate]);

  return null;
}