import {
  ArrowUp,
  CalendarClock,
  ExternalLink,
  MessageSquare,
} from "lucide-react";

import type { ZFeedSubredditPost } from "~/entities/feeds/models";

import { Separator } from "~/shared/ui/separator";
import formatLargeNumber from "~/shared/utils/format-large-number";
import { getTimeDifference } from "~/shared/utils/time-diff";

import { OutLink } from "~/widgets/out-link";

export function PostCard({
  index,
  post,
  handleSheetOpen,
  setCurrentIndex,
}: {
  index: number;
  post: ZFeedSubredditPost;
  handleSheetOpen: (isOpen: boolean) => void;
  setCurrentIndex: (index: number) => void;
}) {
  const createdAt = getTimeDifference({
    value: post.postCreatedAt * 1000,
    suffixEnabled: true,
    nearest: true,
    limitMonth: true,
  })[1];

  const handleOpenSheet = () => {
    setCurrentIndex(index);
    handleSheetOpen(true);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      key={post.postId}
      onClick={handleOpenSheet}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleOpenSheet();
        }
      }}
      className="group/card-item hover-lift shadow-primary/20 clickable flex max-h-64 min-h-32 min-w-full flex-col gap-3 border py-3 shadow"
    >
      <div className="flex items-center justify-between px-3 text-xs">
        <OutLink
          onClick={(e) => e.stopPropagation()}
          className="text-sm font-bold tracking-wider"
          href={`https://www.reddit.com/r/${post.subreddit}`}
        >
          {post.subreddit}
        </OutLink>

        <span className="flex items-center gap-1.5">
          <CalendarClock className="size-3" />
          <span suppressHydrationWarning>{createdAt}</span>
        </span>
      </div>

      <p className="group-hover/card-item:text-primary text-foreground line-clamp-3 px-3 text-base tracking-wide">
        {post.postTitle}
      </p>

      <div className="flex grow flex-col justify-end gap-2">
        {post.postDomain !== `self.${post.subreddit}` &&
          post.postDomain !== "i.redd.it" && (
            <>
              <Separator />
              <OutLink
                onClick={(e) => e.stopPropagation()}
                href={post.postUrl}
                className="flex items-center gap-1 px-3 text-xs"
              >
                <ExternalLink className="size-4" />
                <span>{post.postDomain}</span>
              </OutLink>
            </>
          )}
        <Separator />

        <div className="px-3 text-xs">
          <div className="flex items-center gap-2">
            <ArrowUp className="size-4" />
            <span>{formatLargeNumber(post.postVotes)} votes</span>
            <span>•</span>
            <MessageSquare className="size-4" />
            <span>{formatLargeNumber(post.postCommentsCount)} comments</span>
          </div>
        </div>
      </div>
    </div>
  );
}