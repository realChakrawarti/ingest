import type { ReactNode } from "react";

import { Skeleton } from "~/shared/ui/skeleton";

import GridContainer from "~/widgets/grid-container";
import YouTubeSkeletonCard from "~/widgets/youtube/youtube-skeleton-card";
export default function FeedLoadingSkeleton() {
  return (
    <div className="space-y-4 pt-7 pb-6">
      <section className="space-y-4 px-2 md:px-3">
        <Skeleton className="bg-primary/10 size-full min-h-45 w-full rounded-md" />
        <Skeleton className="h-6 w-48" />
      </section>

      <FilterSection />
      <VideoSection>
        {Array.from(Array(4).keys()).map((index) => (
          <YouTubeSkeletonCard key={index} />
        ))}
      </VideoSection>
      <VideoSection>
        {Array.from(Array(4).keys()).map((index) => (
          <YouTubeSkeletonCard key={index} />
        ))}
      </VideoSection>
      <VideoSection>
        {Array.from(Array(4).keys()).map((index) => (
          <YouTubeSkeletonCard key={index} />
        ))}
      </VideoSection>
    </div>
  );
}

function FilterSection() {
  return (
    <section className="space-y-4 px-0 md:px-3">
      <div className="flex items-center gap-2 px-2 md:px-0">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton className="h-6 w-20" key={i} />
        ))}
      </div>
    </section>
  );
}

function VideoSection({ children }: { children: ReactNode[] }) {
  return (
    <section className="space-y-4 px-0 md:px-3">
      <div className="flex items-center gap-2 px-2 md:px-0">
        <Skeleton className="h-6 w-1 rounded-md" />
        <Skeleton className="h-6 w-32" />
      </div>
      <GridContainer>{children}</GridContainer>
    </section>
  );
}