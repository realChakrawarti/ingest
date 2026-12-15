import type { ZFeedChannel } from "~/entities/feeds/models";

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

function ChannelTable({
  channels,
  handleDelete,
}: {
  channels: ZFeedChannel[];
  handleDelete: (id: string) => Promise<void>;
}) {
  if (!channels.length) {
    return null;
  }

  return (
    <Table>
      <TableCaption>
        <b>{channels?.length} of 15</b> channels added.
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="max-w-12.5">SL No</TableHead>
          <TableHead className="max-w-37.5">Channel</TableHead>
          <TableHead>Channel ID</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {channels?.map((feedChannel, idx: number) => {
          const { channelHandle, channelId, channelLogo, channelTitle } =
            feedChannel;
          return (
            <TableRow key={channelId}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>
                <FeedItemIdentity
                  imageUrl={channelLogo}
                  imageAlt={channelTitle}
                  href={channelHandle ? `https://www.youtube.com/${channelHandle}` : null}
                  title={channelTitle}
                />
              </TableCell>
              <TableCell>{channelId}</TableCell>
              <TableCell>
                <FeedItemDeleteButton
                  itemTitle={channelTitle}
                  itemKind="channel"
                  onDelete={() => handleDelete(channelId)}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default ChannelTable;