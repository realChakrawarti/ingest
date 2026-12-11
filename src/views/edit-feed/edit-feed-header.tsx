import type { KeyedMutator } from "swr";

import Link from "next/link";
import { LinkIcon } from "lucide-react";

import type { ZFeedByID, ZFeedChannel } from "~/entities/feeds/models";

import type { ApiResponse } from "~/shared/lib/next/nx-response";
import { Badge } from "~/shared/ui/badge";
import { Button } from "~/shared/ui/button";
import { Skeleton } from "~/shared/ui/skeleton";

import BackLink from "~/widgets/back-link";
import JustTip from "~/widgets/just-the-tip";

import UpdateFeedMeta from "./update-feed-meta";

type EditFeedHeaderProps = {
  feedId: string;
  feedsData: ZFeedByID | null | undefined;
  isLoading: boolean;
  revalidateFeed: KeyedMutator<ApiResponse<ZFeedByID>>;
  savedChannels: ZFeedChannel[];
};

export default function EditFeedHeader({
  feedId,
  feedsData,
  isLoading,
  revalidateFeed,
  savedChannels,
}: EditFeedHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 p-3">
      <div className="flex items-center gap-4">
        <BackLink className="size-6" href="/dashboard" />
        {isLoading ? (
          <Skeleton className="h-6 w-16" />
        ) : (
          <Badge className="text-sm">
            {feedsData?.isPublic ? "Public" : "Private"}
          </Badge>
        )}
        <div className="flex items-center gap-2">
          {isLoading ? (
            <div className="space-y-1">
              <Skeleton className="h-7 w-32" />
              <Skeleton className="h-4 w-32 lg:h-5" />
            </div>
          ) : (
            <div className="space-y-1">
              <h1 className="text-lg lg:text-xl">{feedsData?.title}</h1>
              <h2 className="text-xs lg:text-sm">
                {feedsData?.description ?? ""}
              </h2>
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {isLoading ? (
          <Skeleton className="size-7" />
        ) : (
          <UpdateFeedMeta
            feedId={feedId}
            revalidateFeed={revalidateFeed}
            title={feedsData?.title ?? ""}
            description={feedsData?.description ?? ""}
            isPublic={feedsData?.isPublic ?? true}
            lastUpdatedAt={feedsData?.lastUpdatedAt}
          />
        )}
        {isLoading ? (
          <Skeleton className="size-7" />
        ) : savedChannels.length ? (
          <Link href={`/f/${feedId}`} target="_blank">
            <JustTip label="Visit Feed">
              <Button variant="ghost" size="icon" aria-label="Visit feed">
                <LinkIcon />
              </Button>
            </JustTip>
          </Link>
        ) : null}
      </div>
    </div>
  );
}