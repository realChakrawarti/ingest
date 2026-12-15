import type { ZFeedPodcast } from "~/entities/feeds/models";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableRow,
} from "~/shared/ui/table";

import { FeedItemDeleteButton, FeedItemIdentity } from "./feed-item-cells";
import FeedTableHeader from "./feed-table-header";

interface PodcastTableProps {
  podcasts: ZFeedPodcast[];
  handleDelete: (id: number) => void;
}

export default function PodcastTable({
  podcasts,
  handleDelete,
}: PodcastTableProps) {
  if (!podcasts.length) {
    return null;
  }

  return (
    <Table>
      <TableCaption>A list of podcasts.</TableCaption>
      <FeedTableHeader idLabel="Podcast ID" nameLabel="Podcast Title" />
      <TableBody>
        {podcasts?.map((podcast, idx: number) => {
          const { podcastTitle, podcastArtwork, podcastLink, podcastId } =
            podcast;
          return (
            <TableRow key={podcastId}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>
                <FeedItemIdentity
                  imageUrl={podcastArtwork}
                  imageAlt={podcastLink}
                  href={podcastLink}
                  title={podcastTitle}
                />
              </TableCell>
              <TableCell>{podcastId}</TableCell>
              <TableCell>
                <FeedItemDeleteButton
                  itemTitle={podcastTitle}
                  itemKind="podcast"
                  onDelete={() => handleDelete(podcastId)}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}