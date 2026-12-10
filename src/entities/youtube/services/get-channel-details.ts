import type { ChannelDetails } from "../models";

import {
  YOUTUBE_CHANNEL_INFORMATION_BY_HANDLE,
  YOUTUBE_CHANNEL_INFORMATION_BY_IDS,
  YOUTUBE_VIDEO_DATA,
} from "~/shared/lib/api/youtube-endpoints";

async function fetchYouTubeJson(url: string, context: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${context} failed with status ${response.status}.`);
  }

  return response.json();
}

function generateChannelDetails(item: any) {
  const channelData = item.snippet;
  const channelStats = item.statistics;

  const data: ChannelDetails = {
    channelDescription: channelData.description,
    channelHandle: channelData.customUrl,
    channelId: item.id,
    channelLogo: channelData.thumbnails.medium.url,
    channelSubscriberCount: channelStats.subscriberCount,
    channelTitle: channelData.title,
    channelVideoCount: channelStats.videoCount,
    channelViewCount: channelStats.viewCount,
  };

  return data;
}

type ChannelParams = {
  channelId: string;
  channelHandle: string;
};

export async function getChannelDetails({
  channelId = "",
  channelHandle = "",
}: ChannelParams) {
  if (channelId) {
    const result = await fetchYouTubeJson(
      YOUTUBE_CHANNEL_INFORMATION_BY_IDS([channelId], 1),
      "YouTube channel lookup"
    );
    const item = result.items[0];
    return generateChannelDetails(item);
  }

  if (channelHandle) {
    const result = await fetchYouTubeJson(
      YOUTUBE_CHANNEL_INFORMATION_BY_HANDLE(channelHandle),
      "YouTube channel lookup"
    );
    const item = result.items[0];
    return generateChannelDetails(item);
  }
}

export async function getChannelDetailsFromVideoId(videoId: string) {
  const result = await fetchYouTubeJson(
    YOUTUBE_VIDEO_DATA(videoId),
    "YouTube video lookup"
  );

  const videoData = result.items[0].snippet;

  const channelId = videoData.channelId;

  if (channelId) {
    const result = await fetchYouTubeJson(
      YOUTUBE_CHANNEL_INFORMATION_BY_IDS([channelId], 1),
      "YouTube channel lookup"
    );
    const channelData = result.items[0].snippet;
    const channelStats = result.items[0].statistics;

    const data: ChannelDetails = {
      channelDescription: channelData.description,
      channelHandle: channelData.customUrl,
      channelId: videoData.channelId,
      channelLogo: channelData.thumbnails.medium.url,
      channelSubscriberCount: channelStats.subscriberCount,
      channelTitle: videoData.channelTitle,
      channelVideoCount: channelStats.videoCount,
      channelViewCount: channelStats.viewCount,
    };
    return data;
  }
}