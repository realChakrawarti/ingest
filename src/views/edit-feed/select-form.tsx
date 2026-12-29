import type { KeyedMutator } from "swr";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import type { ZFeedByID, ZFeedChannel } from "~/entities/feeds/models";

import fetchApi from "~/shared/lib/api/fetch";
import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { Button } from "~/shared/ui/button";
import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";
import Log from "~/shared/utils/terminal-logger";

import useFeedStore from "~/stores/feed-store";

function formatSubscribers(subs: number) {
  const K = 1_000;
  const M = 1_000_000;

  if (subs >= M) return `${(subs / M).toFixed(2)}M`;
  if (subs >= K) return `${(subs / K).toFixed(2)}K`;

  return subs.toString();
}

export default function SelectForm({
  revalidateFeed,
  setIsDialogOpen,
}: {
  revalidateFeed: KeyedMutator<ApiResponse<ZFeedByID>>;
  setIsDialogOpen: (_open: boolean) => void;
}) {
  const [selectionType, setSelectionType] = useState<
    "channel" | "playlists" | null
  >(null);

  const [isLoading, setIsLoading] = useState(false);
  const {
    setFormStep,
    channelInfo,
    setChannelPlaylists,
    savedPlaylists,
    savedChannels,
    resetTempData,
  } = useFeedStore();

  const { feedId } = useParams<{ feedId: string }>();

  const handleAddChannel = async () => {
    // 1. Check channelInfo.title and channelInfo.id

    if (!channelInfo) {
      return;
    }

    const channelExists = savedChannels?.find(
      (item) => item.channelId === channelInfo.channelId
    );

    const playlistWithChannelExists = savedPlaylists?.find(
      (item) => item.channelId === channelInfo.channelId
    );

    if (playlistWithChannelExists) {
      toast(
        <>
          <HighlightText>{channelInfo.channelTitle}</HighlightText> already has
          specific playlists.
        </>,
        {
          description: (
            <>
              Remove <HighlightText>{channelInfo.channelTitle}</HighlightText>{" "}
              playlists to add this channel.
            </>
          ),
        }
      );

      setSelectionType(null);
      return;
    }

    if (channelExists) {
      toast(
        <>
          <HighlightText>{channelInfo.channelTitle}</HighlightText> is already
          added.
        </>
      );
      setSelectionType(null);
      return;
    }

    const channelDetails: ZFeedChannel = {
      channelDescription: channelInfo.channelDescription,
      channelHandle: channelInfo.channelHandle,
      channelId: channelInfo.channelId,
      channelLogo: channelInfo.channelLogo,
      channelTitle: channelInfo.channelTitle,
      type: "channel",
    };

    try {
      setIsLoading(true);
      const result = await fetchApi(`/feeds/${feedId}/channel`, {
        body: JSON.stringify(channelDetails),
        method: "PATCH",
      });

      if (result.success) {
        revalidateFeed();
        resetTempData();
        setIsDialogOpen(false);
        toast(
          <>
            <HighlightText>{channelInfo.channelTitle}</HighlightText> added
            successfully.
          </>
        );
      } else {
        toast(
          <>
            Unable to add{" "}
            <HighlightText>{channelInfo.channelTitle}</HighlightText>.
          </>,
          {
            description: result.message,
          }
        );
      }
    } catch (err) {
      if (err instanceof Error) {
        Log.fail(err.message);
      } else {
        Log.fail(String(err));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBrowsePlaylists = async () => {
    setSelectionType("playlists");

    // Check if the channel is already added

    const channelExists = savedChannels.find(
      (item) => item.channelId === channelInfo.channelId
    );

    if (channelExists) {
      toast(
        <>
          <HighlightText>{channelInfo.channelTitle}</HighlightText> is already
          added to the feed.
        </>,
        {
          description:
            "Please remove the channel before proceeding to add specific playlist from the same channel.",
        }
      );
      setSelectionType(null);
      return;
    }

    setIsLoading(true);
    try {
      const result = await fetchApi(
        `/youtube/playlists?channelId=${channelInfo.channelId}`
      );

      if (!result.success) {
        toast(
          <>
            Unable to load playlists for{" "}
            <HighlightText>{channelInfo.channelTitle}</HighlightText>.
          </>,
          {
            description: result.message,
          }
        );
        return;
      }

      const playlists = result.data;

      if (!playlists.length) {
        toast(
          <>
            No playlists found for{" "}
            <HighlightText>{channelInfo.channelTitle}</HighlightText>.
          </>
        );
        return;
      }

      setChannelPlaylists(playlists);
      setFormStep("playlists");
    } catch (err) {
      Log.fail(`${err}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 rounded-lg border p-4">
        <img
          className="size-12 rounded-md"
          src={channelInfo?.channelLogo}
          alt={channelInfo?.channelTitle}
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg tracking-normal">
            {channelInfo.channelTitle}
          </h3>
          <p className="text-muted-foreground text-sm">
            Subscribers: {formatSubscribers(channelInfo.channelSubscriberCount)}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="font-medium">What would you like to add?</h4>

        <div className="grid gap-3">
          <Button
            variant={selectionType === "channel" ? "default" : "outline"}
            className="h-auto justify-start p-4"
            onClick={() => {
              setSelectionType("channel");
              handleAddChannel();
            }}
            disabled={selectionType === "playlists" || isLoading}
          >
            {isLoading && selectionType === "channel" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            <div className="text-left">
              <div className="font-medium">Entire Channel</div>
              <div className="text-sm opacity-70">
                Add all videos from this channel
              </div>
            </div>
          </Button>

          <Button
            variant={selectionType === "playlists" ? "default" : "outline"}
            className="h-auto justify-start p-4"
            onClick={handleBrowsePlaylists}
            disabled={selectionType === "channel" || isLoading}
          >
            {isLoading && selectionType === "playlists" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            <div className="text-left">
              <div className="font-medium">Specific Playlists</div>
              <div className="text-sm opacity-70">
                Choose individual playlists from this channel
              </div>
            </div>
          </Button>
        </div>

        <div className="text-muted-foreground bg-muted rounded-lg p-3 text-xs">
          <strong>Note:</strong> You can either add the entire channel OR
          specific playlists, but not both.
        </div>
      </div>
    </div>
  );
}