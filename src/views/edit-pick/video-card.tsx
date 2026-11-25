import { Trash2Icon, MoreVerticalIcon } from "lucide-react";

import type { ZVideoMetadataCompatible } from "~/entities/feeds/models";

import type { YouTubeCardOptions } from "~/shared/types-schema/types";
import { Button } from "~/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "~/shared/ui/popover";

import { ChannelMeta } from "~/widgets/youtube/components";

function RemoveVideo({
  removeVideo,
  videoId,
}: Pick<ZVideoMetadataCompatible, "videoId"> &
  Pick<YouTubeCardOptions, "removeVideo">) {
  if (typeof removeVideo === "function")
    return (
      <Button
        variant="ghost"
        className="hover:bg-accent flex w-full cursor-pointer justify-start gap-2 rounded-lg p-2 text-xs"
        onClick={() => removeVideo(videoId)}
      >
        <Trash2Icon className="mr-2 h-4 w-4" />
        Remove video
      </Button>
    );
  return null;
}

interface VideoCardProps {
  video: ZVideoMetadataCompatible;
  removeVideo: (_videoId: string) => Promise<void>;
}

export default function VideoCard({ video, removeVideo }: VideoCardProps) {
  const { videoId, videoTitle, videoThumbnail } = video;

  return (
    <div className="flex flex-col gap-3">
      <div key={videoId} className="relative overflow-hidden">
        <div className="relative aspect-video overflow-hidden">
          <img className="rounded-md" src={videoThumbnail} alt={videoTitle} />
        </div>
        <Popover>
          <PopoverTrigger
            nativeButton={false}
            render={
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-3 right-0 h-6 w-6"
                >
                  <MoreVerticalIcon className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </div>
            }
          />
          <PopoverContent
            side="top"
            align="end"
            className="w-50 rounded-lg border-none p-1"
          >
            <RemoveVideo videoId={videoId} removeVideo={removeVideo} />
          </PopoverContent>
        </Popover>
        <div className="py-3">
          <ChannelMeta video={video} hideAvatar />
        </div>
      </div>
    </div>
  );
}