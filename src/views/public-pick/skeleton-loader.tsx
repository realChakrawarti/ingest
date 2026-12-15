import { Skeleton } from "~/shared/ui/skeleton";

import { ItemSection } from "~/widgets/item-section";
import YouTubeSkeletonCard from "~/widgets/youtube/youtube-skeleton-card";

export function PickLoadingSkeleton() {
  return (
    <div className="space-y-4 pt-7 pb-6">
      <section className="space-y-4 px-2 md:px-3">
        <Skeleton className="bg-primary/10 size-full min-h-45 w-full rounded-md" />
        <Skeleton className="h-6 w-48" />
      </section>
      {Array.from(Array(4).keys()).map((index) => (
        <ItemSection key={`section-${index}`}>
          {Array.from(Array(4).keys()).map((index) => (
            <YouTubeSkeletonCard key={`card-${index}`} />
          ))}
        </ItemSection>
      ))}
    </div>
  );
}