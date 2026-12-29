"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyIcon, ShareIcon } from "lucide-react";

import appConfig from "~/shared/app-config";
import { Button } from "~/shared/ui/button";
import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";

type SharePickProps = {
  pickId: string;
  pickDescription: string;
  pickTitle: string;
};

export default function SharePick({
  pickId,
  pickDescription,
  pickTitle,
}: SharePickProps) {
  const shareData = useMemo(
    () => ({
      text: pickDescription,
      title: pickTitle,
      url: `${appConfig.url}/p/${pickId}`,
    }),
    [pickId, pickDescription, pickTitle]
  );

  const copyLink = () => {
    window.navigator.clipboard.writeText(shareData.url);
    toast(
      <>
        <HighlightText>{pickTitle}</HighlightText> link copied.
      </>,
      {
        description: "The pick link has been copied to your clipboard.",
      }
    );
  };

  const shareLink = async () => {
    try {
      await window.navigator.share(shareData);
    } catch (err) {
      if (err instanceof Error) {
        return toast(
          <>
            Unable to share <HighlightText>{pickTitle}</HighlightText>.{" "}
            {err.message}
          </>
        );
      }

      return toast(
        <>
          Unable to share <HighlightText>{pickTitle}</HighlightText>.
        </>
      );
    }
  };

  const [canShare, setCanShare] = useState(false);

  // Firefox doesn't support it yet, 23-11-2024
  useEffect(() => {
    setCanShare(
      typeof window.navigator.canShare === "function" &&
        window.navigator.canShare(shareData)
    );
  }, [shareData]);

  if (canShare) {
    return (
      <Button
        variant="outline"
        className="flex items-center gap-2 text-sm"
        onClick={shareLink}
      >
        <ShareIcon className="size-4" />
        Share pick
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      className="flex items-center gap-2 text-sm"
      onClick={copyLink}
    >
      <CopyIcon className="size-4" />
      Copy to Clipboard
    </Button>
  );
}