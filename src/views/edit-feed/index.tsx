"use client";

import { Separator } from "~/shared/ui/separator";

import EditFeedHeader from "./edit-feed-header";
import EditFeedTabs from "./edit-feed-tabs";
import { useEditFeedData, useFeedItemDeletion } from "./use-edit-feed";

export default function EditFeed({ feedId }: { feedId: string }) {
  const {
    error,
    feedsData,
    isLoading,
    revalidateFeed,
    savedChannels,
    savedPlaylists,
    savedPodcasts,
    savedSubreddits,
  } = useEditFeedData(feedId);

  const {
    handleDeleteSaved,
    handleDeleteSavedPlaylist,
    handleDeleteSavedPodcast,
    handleDeleteSavedSubreddit,
  } = useFeedItemDeletion({
    feedId,
    revalidateFeed,
    savedChannels,
    savedPlaylists,
    savedPodcasts,
    savedSubreddits,
  });

  return (
    <div>
      <EditFeedHeader
        feedId={feedId}
        feedsData={feedsData}
        isLoading={isLoading}
        revalidateFeed={revalidateFeed}
        savedChannels={savedChannels}
      />
      <Separator className="my-3" />
      {error && <p>Something went wrong!</p>}
      <EditFeedTabs
        handleDeleteSaved={handleDeleteSaved}
        handleDeleteSavedPlaylist={handleDeleteSavedPlaylist}
        handleDeleteSavedPodcast={handleDeleteSavedPodcast}
        handleDeleteSavedSubreddit={handleDeleteSavedSubreddit}
        revalidateFeed={revalidateFeed}
        savedChannels={savedChannels}
        savedPlaylists={savedPlaylists}
        savedPodcasts={savedPodcasts}
        savedSubreddits={savedSubreddits}
      />
    </div>
  );
}