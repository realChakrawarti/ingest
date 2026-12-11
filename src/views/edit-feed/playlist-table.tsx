import type { ZFeedPlaylist } from "~/entities/feeds/models";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/shared/ui/table";

import { FeedItemDeleteButton, FeedItemIdentity } from "./feed-item-cells";

interface PlaylistTableProps {
  playlists: ZFeedPlaylist[];
  handleDelete: (_id: string) => void;
}

export default function PlaylistTable({
  playlists,
  handleDelete,
}: PlaylistTableProps) {
  if (!playlists.length) {
    return null;
  }

  return (
    <Table>
      <TableCaption>
        <b>{playlists?.length} of 15</b> playlists added.
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="max-w-12.5">SL No</TableHead>
          <TableHead className="max-w-37.5">Playlist Title</TableHead>
          <TableHead>Playlist ID</TableHead>
          <TableHead className="text-center">Channel</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {playlists?.map((playlist, idx: number) => {
          const {
            playlistTitle,
            playlistId,
            channelLogo,
            channelTitle,
            channelHandle,
          } = playlist;
          return (
            <TableRow key={playlist?.playlistId}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>{playlistTitle}</TableCell>
              <TableCell>{playlistId}</TableCell>
              <TableCell>
                <FeedItemIdentity
                  imageUrl={channelLogo}
                  imageAlt={channelTitle}
                  href={channelHandle ? `https://www.youtube.com/${channelHandle}` : null}
                  title={channelTitle}
                />
              </TableCell>
              <TableCell>
                <FeedItemDeleteButton
                  itemTitle={playlistTitle}
                  itemKind="playlist"
                  onDelete={() => handleDelete(playlistId)}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}