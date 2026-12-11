import type { ZFeedSubreddit } from "~/entities/feeds/models";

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

interface SubredditTableProps {
  subreddits: ZFeedSubreddit[];
  handleDelete: (_id: string) => void;
}

export default function SubredditTable({
  subreddits,
  handleDelete,
}: SubredditTableProps) {
  if (!subreddits.length) {
    return null;
  }

  return (
    <Table>
      <TableCaption>
        <b>{subreddits?.length} of 10</b> subreddits added.
      </TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="max-w-12.5">SL No</TableHead>
          <TableHead>Subreddit</TableHead>
          <TableHead>Subreddit ID</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {subreddits?.map((subreddit, idx: number) => {
          const {
            subredditName,
            subredditIcon,
            subredditUrl,
            subredditTitle,
            subredditId,
          } = subreddit;
          return (
            <TableRow key={subredditId}>
              <TableCell>{idx + 1}</TableCell>
              <TableCell>
                <FeedItemIdentity
                  imageUrl={subredditIcon}
                  imageAlt={subredditUrl}
                  href={subredditUrl ? `https://www.reddit.com${subredditUrl}` : null}
                  title={subredditTitle}
                />
              </TableCell>
              <TableCell>
                r/{subredditName} - ({subredditId})
              </TableCell>
              <TableCell>
                <FeedItemDeleteButton
                  itemTitle={subredditTitle}
                  itemKind="subreddit"
                  onDelete={() => handleDelete(subredditId)}
                />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}