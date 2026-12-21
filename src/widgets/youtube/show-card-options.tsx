"use client";

import { useState } from "react";
import { MoreVerticalIcon } from "lucide-react";

import useSWR from "swr";

import type { ZVideoMetadataCompatible } from "~/entities/feeds/models";

import { useIsMobile } from "~/shared/hooks/use-mobile";
import type { YouTubeCardOptions } from "~/shared/types-schema/types";
import { Button } from "~/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/shared/ui/popover";
import { Sheet, SheetContent, SheetTrigger } from "~/shared/ui/sheet";

import {
  CopyLink,
  DownloadVideo,
  RemoveWatchLater,
  WatchLater,
} from "./components";
import MarkedWatched from "./marked-watched";

type CobaltInstances = {
  youtube: string[];
  facebook: string[];
  rutube: string[];
  bluesky: string[];
  tumblr: string[];
  "youtube-music": string[];
  bilibili: string[];
  pinterest: string[];
  instagram: string[];
  soundcloud: string[];
  odnoklassniki: string[];
  dailymotion: string[];
  snapchat: string[];
  "youtube-shorts": string[];
  twitter: string[];
  loom: string[];
  vimeo: string[];
  xiaohongshu: string[];
  "twitch-clips": string[];
  vk: string[];
  streamable: string[];
  tiktok: string[];
  reddit: string[];
  newgrounds: string[];
};

export default function ShowCardOption({
  addWatchLater,
  removeWatchLater,
  markWatched,
  video,
}: Pick<
  YouTubeCardOptions,
  "addWatchLater" | "removeWatchLater" | "markWatched"
> & {
  video: ZVideoMetadataCompatible;
}) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  const { data: cobaltYTInstances } = useSWR(
    "https://cobalt.directory/api/working?type=frontends",
    async (url) => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to fetch Cobalt instances: ${res.status}`);
      }
      const json = await res.json();
      if (!json?.data || typeof json.data !== "object") {
        throw new Error("Invalid response structure from Cobalt API");
      }
      return json.data as CobaltInstances;
    },
    {
      errorRetryCount: 0,
      refreshInterval: 5 * 60 * 1000, // 5 minutes
      revalidateOnFocus: false,
    }
  );

  return (
    <div className="relative">
      {isMobile ? (
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-3 right-0 size-6"
              >
                <MoreVerticalIcon className="size-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            }
          />
          <SheetContent
            side="bottom"
            className="max-h-[50vh] min-h-20 rounded-t-2xl p-3 pt-6 [&>button]:hidden"
          >
            <div className="flex flex-col gap-4">
              {markWatched && video?.videoAvailability === "none" ? (
                <MarkedWatched video={video} />
              ) : null}
              <CopyLink videoId={video.videoId} videoTitle={video.videoTitle} />
              <WatchLater addWatchLater={addWatchLater} videoData={video} />
              <RemoveWatchLater
                videoId={video.videoId}
                videoTitle={video.videoTitle}
                removeWatchLater={removeWatchLater}
              />
              {video?.videoAvailability === "none" ? (
                <DownloadVideo
                  disabled={!cobaltYTInstances?.youtube?.length}
                  cobaltYTInstances={cobaltYTInstances?.youtube ?? []}
                  videoId={video.videoId}
                  videoTitle={video.videoTitle}
                />
              ) : null}
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-3 right-0 size-6"
              >
                <MoreVerticalIcon className="size-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            }
          />
          <PopoverContent
            onClick={() => setIsOpen(false)}
            side="top"
            align="end"
            className="w-50 rounded-lg border-none p-1"
          >
            {markWatched && video?.videoAvailability === "none" ? (
              <MarkedWatched video={video} />
            ) : null}
            <CopyLink videoId={video.videoId} videoTitle={video.videoTitle} />
            <WatchLater addWatchLater={addWatchLater} videoData={video} />
            <RemoveWatchLater
              videoId={video.videoId}
              videoTitle={video.videoTitle}
              removeWatchLater={removeWatchLater}
            />
            {video?.videoAvailability === "none" ? (
              <DownloadVideo
                disabled={!cobaltYTInstances?.youtube?.length}
                cobaltYTInstances={cobaltYTInstances?.youtube ?? []}
                videoId={video.videoId}
                videoTitle={video.videoTitle}
              />
            ) : null}
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}