"use client";

import { useEffect, useState } from "react";

import { useLocalUserSettings } from "~/shared/hooks/use-local-user-settings";
import { indexedDB } from "~/shared/lib/api/dexie";
import Log from "~/shared/utils/terminal-logger";

type UseHideWatchedVideoOptions = {
  hideWatchedVideo: boolean;
  videoId: string;
  watchedStatus: string | null;
};

export function useHideWatchedVideo({
  hideWatchedVideo,
  videoId,
  watchedStatus,
}: UseHideWatchedVideoOptions) {
  const { localUserSettings } = useLocalUserSettings(null);
  const [isWatched, setIsWatched] = useState(false);

  useEffect(() => {
    if (!hideWatchedVideo || watchedStatus === "all") return;

    const videoProgress = indexedDB["history"].get(videoId);

    videoProgress
      .then((videoData) => {
        const watched =
          videoData &&
          videoData.completed > localUserSettings.watchedPercentage;
        if (watched) {
          setIsWatched(true);
        }
      })
      .catch((err) => {
        Log.debug(err);
      });
  }, [
    hideWatchedVideo,
    localUserSettings.watchedPercentage,
    videoId,
    watchedStatus,
  ]);

  return isWatched && watchedStatus === "incomplete";
}