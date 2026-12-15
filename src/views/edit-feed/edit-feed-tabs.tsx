"use client";

import type { KeyedMutator } from "swr";

import { PodcastIcon } from "lucide-react";

import { SiReddit, SiYoutube } from "@icons-pack/react-simple-icons";
import { parseAsString, useQueryState } from "nuqs";

import type {
  ZFeedByID,
  ZFeedChannel,
  ZFeedPlaylist,
  ZFeedPodcast,
  ZFeedSubreddit,
} from "~/entities/feeds/models";

import type { ApiResponse } from "~/shared/lib/next/nx-response";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/shared/ui/empty";
import { Marker, MarkerContent } from "~/shared/ui/marker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/shared/ui/tabs";

import AddChannelPlaylistDialog from "./add-channel-playlist-dialog";
import AddPodcastDialog from "./add-podcast-dialog";
import AddSubredditDialog from "./add-subreddit-dialog";
import ChannelTable from "./channel-table";
import PlaylistTable from "./playlist-table";
import PodcastTable from "./podcast-table";
import SubredditTable from "./subreddit-table";

type RevalidateFeed = KeyedMutator<ApiResponse<ZFeedByID>>;

type EditFeedTabsProps = {
  handleDeleteSaved: (id: string) => Promise<void>;
  handleDeleteSavedPlaylist: (id: string) => void;
  handleDeleteSavedPodcast: (id: number) => void;
  handleDeleteSavedSubreddit: (id: string) => void;
  revalidateFeed: RevalidateFeed;
  savedChannels: ZFeedChannel[];
  savedPlaylists: ZFeedPlaylist[];
  savedPodcasts: ZFeedPodcast[];
  savedSubreddits: ZFeedSubreddit[];
};

export default function EditFeedTabs({
  handleDeleteSaved,
  handleDeleteSavedPlaylist,
  handleDeleteSavedPodcast,
  handleDeleteSavedSubreddit,
  revalidateFeed,
  savedChannels,
  savedPlaylists,
  savedPodcasts,
  savedSubreddits,
}: EditFeedTabsProps) {
  const [type, setType] = useQueryState(
    "type",
    parseAsString.withDefault("youtube").withOptions({
      history: "replace",
      shallow: true,
    })
  );

  return (
    <Tabs
      value={type}
      onValueChange={(value) => {
        void setType(value);
      }}
      className="space-y-7 px-3 py-2"
    >
      <div className="flex justify-between">
        <TabsList>
          <TabsTrigger value="youtube">YouTube</TabsTrigger>
          <TabsTrigger value="reddit">Subreddit</TabsTrigger>
          <TabsTrigger value="podcast">Podcast</TabsTrigger>
        </TabsList>
        {type === "youtube" &&
        (savedChannels.length || savedPlaylists.length) ? (
          <AddChannelPlaylistDialog revalidateFeed={revalidateFeed} />
        ) : null}
        {type === "reddit" && savedSubreddits.length ? (
          <AddSubredditDialog revalidateFeed={revalidateFeed} />
        ) : null}
        {type === "podcast" && savedPodcasts.length ? (
          <AddPodcastDialog revalidateFeed={revalidateFeed} />
        ) : null}
      </div>

      <TabsContent value="youtube">
        <YouTubeFeedTab
          handleDeleteSaved={handleDeleteSaved}
          handleDeleteSavedPlaylist={handleDeleteSavedPlaylist}
          revalidateFeed={revalidateFeed}
          savedChannels={savedChannels}
          savedPlaylists={savedPlaylists}
        />
      </TabsContent>
      <TabsContent value="reddit">
        <SubredditFeedTab
          handleDeleteSavedSubreddit={handleDeleteSavedSubreddit}
          revalidateFeed={revalidateFeed}
          savedSubreddits={savedSubreddits}
        />
      </TabsContent>
      <TabsContent value="podcast">
        <PodcastFeedTab
          handleDeleteSavedPodcast={handleDeleteSavedPodcast}
          revalidateFeed={revalidateFeed}
          savedPodcasts={savedPodcasts}
        />
      </TabsContent>
    </Tabs>
  );
}

type YouTubeFeedTabProps = {
  handleDeleteSaved: (id: string) => Promise<void>;
  handleDeleteSavedPlaylist: (id: string) => void;
  revalidateFeed: RevalidateFeed;
  savedChannels: ZFeedChannel[];
  savedPlaylists: ZFeedPlaylist[];
};

function YouTubeFeedTab({
  handleDeleteSaved,
  handleDeleteSavedPlaylist,
  revalidateFeed,
  savedChannels,
  savedPlaylists,
}: YouTubeFeedTabProps) {
  return (
    <>
      <div className="space-y-3">
        {savedChannels.length === 0 && savedPlaylists.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="default">
                <SiYoutube className="size-12" />
              </EmptyMedia>
              <EmptyTitle>No channel or playlist</EmptyTitle>
              <EmptyDescription>
                You haven&apos;t added any channel or playlist yet. Get started
                by adding a channel or playlist.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row justify-center gap-2">
              <AddChannelPlaylistDialog revalidateFeed={revalidateFeed} />
            </EmptyContent>
          </Empty>
        ) : null}

        <ChannelTable
          channels={savedChannels}
          handleDelete={handleDeleteSaved}
        />
      </div>

      {savedChannels.length && savedPlaylists.length ? (
        <Marker className="my-8" variant="separator">
          <MarkerContent className="border-border rounded-md border px-3 py-2">
            Playlists
          </MarkerContent>
        </Marker>
      ) : null}

      <PlaylistTable
        playlists={savedPlaylists}
        handleDelete={handleDeleteSavedPlaylist}
      />
    </>
  );
}

type SubredditFeedTabProps = {
  handleDeleteSavedSubreddit: (id: string) => void;
  revalidateFeed: RevalidateFeed;
  savedSubreddits: ZFeedSubreddit[];
};

function SubredditFeedTab({
  handleDeleteSavedSubreddit,
  revalidateFeed,
  savedSubreddits,
}: SubredditFeedTabProps) {
  return (
    <>
      {savedSubreddits.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="default">
              <SiReddit className="size-12" />
            </EmptyMedia>
            <EmptyTitle>No subreddit</EmptyTitle>
            <EmptyDescription>
              You haven&apos;t added any subreddit yet. Get started by adding
              your first subreddit.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <AddSubredditDialog revalidateFeed={revalidateFeed} />
          </EmptyContent>
        </Empty>
      ) : null}
      <SubredditTable
        subreddits={savedSubreddits}
        handleDelete={handleDeleteSavedSubreddit}
      />
    </>
  );
}

type PodcastFeedTabProps = {
  handleDeleteSavedPodcast: (id: number) => void;
  revalidateFeed: RevalidateFeed;
  savedPodcasts: ZFeedPodcast[];
};

function PodcastFeedTab({
  handleDeleteSavedPodcast,
  revalidateFeed,
  savedPodcasts,
}: PodcastFeedTabProps) {
  return (
    <>
      {savedPodcasts.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="default">
              <PodcastIcon className="size-12" />
            </EmptyMedia>
            <EmptyTitle>No podcast</EmptyTitle>
            <EmptyDescription>
              You haven&apos;t added any podcast yet. Get started by adding your
              first podcast.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <AddPodcastDialog revalidateFeed={revalidateFeed} />
          </EmptyContent>
        </Empty>
      ) : null}
      <PodcastTable
        podcasts={savedPodcasts}
        handleDelete={handleDeleteSavedPodcast}
      />
    </>
  );
}