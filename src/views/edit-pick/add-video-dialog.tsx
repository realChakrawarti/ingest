import { type ChangeEvent, useState } from "react";

import type { ZYouTubeVideoMetadata } from "~/entities/youtube/models";

import fetchApi from "~/shared/lib/api/fetch";
import { Regex } from "~/shared/lib/constants";
import { Button } from "~/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/shared/ui/dialog";
import { Input } from "~/shared/ui/input";
import { HighlightText } from "~/shared/ui/toast";
import { toast } from "~/shared/ui/toast-manager";
import Log from "~/shared/utils/terminal-logger";

type VideoLink = {
  link: string;
  error: string;
};

export default function AddVideoDialog({
  pickId,
  revalidatePick,
}: {
  pickId: string;
  revalidatePick: () => void;
}) {
  const [videoLink, setVideoLink] = useState<VideoLink>({
    error: "",
    link: "",
  });
  const handleVideoLink = (e: ChangeEvent<HTMLInputElement>) => {
    setVideoLink((prev) => ({
      ...prev,
      link: e.target.value,
    }));

    if (!Regex.YOUTUBE_VIDEO_LINK.test(e.target.value)) {
      setVideoLink((prev) => ({
        ...prev,
        error: "Invalid YouTube video link.",
      }));

      return;
    }
    setVideoLink((prev) => ({
      ...prev,
      error: "",
    }));
  };

  const addVideoLink = async () => {
    const found = videoLink.link.match(Regex.YOUTUBE_VIDEO_LINK);
    let videoId = "";
    if (found?.length) {
      videoId = found[1];
    }

    if (!videoId) {
      return;
    }

    try {
      const result = await fetchApi<ZYouTubeVideoMetadata>(
        `/youtube/video?videoId=${videoId}`
      );

      if (!result.success) {
        toast(result.message);
        return;
      }

      const resultAdd = await fetchApi(`/picks/${pickId}/add-video`, {
        body: JSON.stringify(result.data),
        method: "PATCH",
      });

      const videoTitle = result.data?.videoTitle;

      if (resultAdd.success) {
        toast(
          videoTitle ? (
            <>
              <HighlightText>{videoTitle}</HighlightText> added successfully.
            </>
          ) : (
            resultAdd.message
          )
        );
        revalidatePick();
      } else {
        toast(
          videoTitle ? (
            <>
              Unable to add <HighlightText>{videoTitle}</HighlightText>.
            </>
          ) : (
            resultAdd.message
          ),
          videoTitle ? { description: resultAdd.message } : {}
        );
      }

      setVideoLink({
        error: "",
        link: "",
      });
    } catch (err) {
      Log.fail(String(err));
      toast("Something went wrong.");
    }
  };

  return (
    <Dialog>
      <DialogTrigger render={<Button>Add video</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Paste YouTube video link</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              placeholder="Enter video URL"
              value={videoLink.link}
              onChange={handleVideoLink}
            />
            <Button
              disabled={Boolean(videoLink.error || !videoLink.link)}
              onClick={addVideoLink}
            >
              Add
            </Button>
          </div>
          {videoLink.error ? (
            <p className="text-validation-foreground text-sm">
              {videoLink.error}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}