import type { KeyedMutator } from "swr";

import { type ChangeEvent, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Search } from "lucide-react";

import Fuse from "fuse.js";

import type { ZFeedByID, ZFeedPlaylist } from "~/entities/feeds/models";
import type { ChannelPlaylist } from "~/entities/youtube/models";

import fetchApi from "~/shared/lib/api/fetch";
import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { Button } from "~/shared/ui/button";
import { Checkbox } from "~/shared/ui/checkbox";
import { Input } from "~/shared/ui/input";
import { Separator } from "~/shared/ui/separator";
import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";
import Log from "~/shared/utils/terminal-logger";

import useFeedStore from "~/stores/feed-store";

import AddItemsButton from "./add-items-button";
import SelectedItemChips from "./selected-item-chips";

export default function PlaylistSelectionForm({
  revalidateFeed,
  setIsDialogOpen,
}: {
  revalidateFeed: KeyedMutator<ApiResponse<ZFeedByID>>;
  setIsDialogOpen: (_open: boolean) => void;
}) {
  const {
    setFormStep,
    channelPlaylists,
    setSearchPlaylists,
    playlistInput,
    setPlaylistInput,
    setSelectedPlaylists,
    selectedPlaylists,
    searchPlaylists,
    resetTempData,
    channelInfo,
  } = useFeedStore();

  const [isLoading, setIsLoading] = useState(false);

  const { feedId } = useParams<{ feedId: string }>();

  function fuzzySearchPlaylist(e: ChangeEvent<HTMLInputElement>) {
    const { value } = e.target;
    setPlaylistInput(value);
    const search = fuse?.search(value);

    if (search?.length) {
      setSearchPlaylists(search.map((item: any) => item.item));
    } else {
      setSearchPlaylists([]);
    }
  }

  const handleAddPlaylists = async () => {
    try {
      setIsLoading(true);

      const playlistDetails = selectedPlaylists.map(
        (item: ChannelPlaylist): ZFeedPlaylist => ({
          channelDescription: channelInfo.channelDescription,
          channelHandle: channelInfo.channelHandle,
          channelId: channelInfo.channelId,
          channelLogo: channelInfo.channelLogo,
          channelTitle: channelInfo.channelTitle,
          playlistDescription: item.playlistDescription,
          playlistId: item.playlistId,
          playlistTitle: item.playlistTitle,
          type: "playlist",
        })
      );

      const result = await fetchApi(`/feeds/${feedId}/playlist`, {
        body: JSON.stringify(playlistDetails),
        method: "PATCH",
      });

      if (result.success) {
        toast(
          selectedPlaylists.length === 1 ? (
            <>
              <HighlightText>
                {selectedPlaylists[0].playlistTitle}
              </HighlightText>{" "}
              added successfully.
            </>
          ) : (
            `${selectedPlaylists.length} playlists added successfully.`
          ),
          selectedPlaylists.length > 1
            ? {
                description: selectedPlaylists.map((playlist, index) => (
                  <span key={playlist.playlistId}>
                    {index > 0 ? ", " : null}
                    <HighlightText>{playlist.playlistTitle}</HighlightText>
                  </span>
                )),
              }
            : {}
        );
        revalidateFeed();
        resetTempData();
      } else {
        toast(
          selectedPlaylists.length === 1 ? (
            <>
              Unable to add{" "}
              <HighlightText>
                {selectedPlaylists[0].playlistTitle}
              </HighlightText>
              .
            </>
          ) : selectedPlaylists.length > 1 ? (
            `Unable to add ${selectedPlaylists.length} playlists.`
          ) : (
            "Something went wrong!"
          ),
          selectedPlaylists.length > 1
            ? {
                description: selectedPlaylists.map((playlist, index) => (
                  <span key={playlist.playlistId}>
                    {index > 0 ? ", " : null}
                    <HighlightText>{playlist.playlistTitle}</HighlightText>
                  </span>
                )),
              }
            : {}
        );
      }
      setIsDialogOpen(false);
    } catch (err) {
      Log.fail(`${err}`);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePlaylistSelection = (playlist: ChannelPlaylist) => {
    // Check if playlist already added
    const playlistExists = selectedPlaylists.find(
      (item) => item.playlistId === playlist.playlistId
    );

    // Remove playlist when already added
    if (playlistExists) {
      const filteredPlaylist = selectedPlaylists.filter(
        (item) => item.playlistId !== playlist.playlistId
      );
      setSelectedPlaylists(filteredPlaylist);
      // Add playlist to the local playlist
    } else {
      setSelectedPlaylists([...selectedPlaylists, playlist]);
    }
  };

  const fuse = useMemo(
    () =>
      channelPlaylists
        ? new Fuse(channelPlaylists, {
            keys: ["playlistTitle", "playlistDescription"],
            threshold: 0.4,
          })
        : null,
    [channelPlaylists]
  );

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
          <Input
            className="input-search-icon pl-10"
            type="search"
            id="playlist-search"
            placeholder="Search playlists..."
            value={playlistInput}
            onChange={fuzzySearchPlaylist}
          />
        </div>
        {searchPlaylists.length === 0 && playlistInput && (
          <p className="text-center text-sm">
            No matching playlists found -{" "}
            <span className="text-primary">{playlistInput}</span>!
          </p>
        )}
      </div>

      <SelectedItemChips
        items={selectedPlaylists}
        getKey={(playlist) => String(playlist.playlistId)}
        getLabel={(playlist) => playlist.playlistTitle}
        getAriaLabel={(playlist) => `Remove ${playlist.playlistTitle}`}
        onRemove={togglePlaylistSelection}
      />

      <Separator />

      <div className="max-h-60 space-y-2 overflow-auto">
        {searchPlaylists.length
          ? searchPlaylists.map((playlist) => (
              <PlaylistItemCheckbox
                key={playlist.playlistId}
                playlist={playlist}
                togglePlaylistSelection={togglePlaylistSelection}
              />
            ))
          : channelPlaylists.map((playlist) => (
              <PlaylistItemCheckbox
                key={playlist.playlistId}
                playlist={playlist}
                togglePlaylistSelection={togglePlaylistSelection}
              />
            ))}
      </div>

      <div className="flex gap-2 pt-4">
        <Button
          variant="outline"
          onClick={() => setFormStep("channel")}
          className="flex-1"
        >
          Back
        </Button>
        <AddItemsButton
          count={selectedPlaylists.length}
          isLoading={isLoading}
          onClick={handleAddPlaylists}
          singularNoun="Playlist"
        />
      </div>
    </div>
  );
}

function PlaylistItemCheckbox({
  playlist,
  togglePlaylistSelection,
}: {
  playlist: ChannelPlaylist;
  togglePlaylistSelection: (playlist: ChannelPlaylist) => void;
}) {
  const { selectedPlaylists } = useFeedStore();
  function playlistAlreadySelected(id: string) {
    return Boolean(selectedPlaylists.find((item) => item.playlistId === id));
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={playlistAlreadySelected(playlist.playlistId)}
      className="hover:bg-muted/50 flex cursor-pointer items-center space-x-3 rounded-lg border p-3"
      onClick={() => togglePlaylistSelection(playlist)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          togglePlaylistSelection(playlist);
        }
      }}
    >
      <Checkbox
        checked={playlistAlreadySelected(playlist.playlistId)}
        tabIndex={-1}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <div className="font-medium">{playlist.playlistTitle}</div>
        <div className="text-muted-foreground text-sm">
          {playlist.videoCount} videos
        </div>
      </div>
    </div>
  );
}