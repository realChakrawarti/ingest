import type { KeyedMutator } from "swr";

import { useEffect } from "react";

import useSWR from "swr";

import type {
  ZFeedByID,
  ZFeedChannel,
  ZFeedPlaylist,
  ZFeedPodcast,
  ZFeedSubreddit,
} from "~/entities/feeds/models";

import fetchApi from "~/shared/lib/api/fetch";
import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { toast } from "~/shared/ui/toast-manager";

import useFeedStore from "~/stores/feed-store";

type RevalidateFeed = KeyedMutator<ApiResponse<ZFeedByID>>;

type UseFeedItemDeletionOptions = {
  feedId: string;
  revalidateFeed: RevalidateFeed;
  savedChannels: ZFeedChannel[];
  savedPlaylists: ZFeedPlaylist[];
  savedPodcasts: ZFeedPodcast[];
  savedSubreddits: ZFeedSubreddit[];
};

export function useEditFeedData(feedId: string) {
  const {
    data: feeds,
    isLoading,
    error,
    mutate: revalidateFeed,
  } = useSWR(
    feedId ? `/feeds/${feedId}` : null,
    (url) => fetchApi<ZFeedByID>(url),
    { revalidateOnFocus: false }
  );

  const feedsData = feeds?.data;

  const {
    savedChannels,
    setSavedChannels,
    setSavedPlaylists,
    setSavedSubreddits,
    savedPlaylists,
    savedSubreddits,
    savedPodcasts,
    setSavedPodcasts,
  } = useFeedStore();

  useEffect(() => {
    if (feedsData) {
      setSavedChannels(
        feedsData.list.filter((item) => item.type === "channel")
      );
      setSavedPlaylists(
        feedsData.list.filter((item) => item.type === "playlist")
      );
      setSavedSubreddits(
        feedsData.list.filter((item) => item.type === "subreddit")
      );
      setSavedPodcasts(
        feedsData.list.filter((item) => item.type === "podcast")
      );
    }
  }, [
    feedsData,
    setSavedChannels,
    setSavedPlaylists,
    setSavedSubreddits,
    setSavedPodcasts,
  ]);

  return {
    error,
    feedsData,
    isLoading,
    revalidateFeed,
    savedChannels,
    savedPlaylists,
    savedPodcasts,
    savedSubreddits,
  };
}

export function useFeedItemDeletion({
  feedId,
  revalidateFeed,
  savedChannels,
  savedPlaylists,
  savedPodcasts,
  savedSubreddits,
}: UseFeedItemDeletionOptions) {
  async function deleteItem(
    endpoint: "channel" | "playlist" | "podcast" | "subreddit",
    item: unknown,
    successMessage: string
  ) {
    const result = await fetchApi(`/feeds/${feedId}/${endpoint}`, {
      body: JSON.stringify(item),
      method: "DELETE",
    });

    if (result.success) {
      toast(successMessage);
      revalidateFeed();
    } else {
      toast("Something went wrong.");
    }
  }

  async function handleDeleteSaved(id: string) {
    const channel = savedChannels.find(
      (item) => item.channelId === id && item.type === "channel"
    );

    if (!channel) {
      return;
    }

    await deleteItem(
      "channel",
      channel,
      `${channel.channelTitle}'s channel deleted from the feed.`
    );
  }

  async function handleDeleteSavedPlaylist(id: string) {
    const playlist = savedPlaylists.find(
      (item) => item.type === "playlist" && item.playlistId === id
    );

    if (!playlist) {
      return;
    }

    await deleteItem(
      "playlist",
      playlist,
      `${playlist.playlistTitle}'s playlist deleted from the feed.`
    );
  }

  async function handleDeleteSavedPodcast(id: number) {
    const podcast = savedPodcasts.find(
      (item) => item.type === "podcast" && item.podcastId === id
    );

    if (!podcast) {
      return;
    }

    await deleteItem(
      "podcast",
      podcast,
      `${podcast.podcastTitle}'s podcast deleted from the feed.`
    );
  }

  async function handleDeleteSavedSubreddit(id: string) {
    const subreddit = savedSubreddits.find(
      (item) => item.type === "subreddit" && item.subredditId === id
    );

    if (!subreddit) {
      return;
    }

    await deleteItem(
      "subreddit",
      subreddit,
      `${subreddit.subredditTitle} subreddit deleted from the feed.`
    );
  }

  return {
    handleDeleteSaved,
    handleDeleteSavedPlaylist,
    handleDeleteSavedPodcast,
    handleDeleteSavedSubreddit,
  };
}