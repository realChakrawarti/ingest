import type { NextRequest } from "next/server";

import getRedditAccessToken, {
  redditRequestHeaders,
  SUBREDDIT_POST_COMMENTS_TOP,
} from "~/shared/lib/api/reddit-endpoints";
import { NxResponse } from "~/shared/lib/next/nx-response";
import { Status } from "~/shared/utils/http-status";

export async function GET(request: NextRequest) {
  const subredditParam = request.nextUrl.searchParams.get("subreddit");
  const postIdParam = request.nextUrl.searchParams.get("postId");

  if (!subredditParam || !postIdParam) {
    return NxResponse.fail(
      "Unable to parse subreddit or post.",
      { code: "BAD_REQUEST", details: "Unable to parse subreddit or post." },
      Status.BadRequest
    );
  }
  const accessToken = await getRedditAccessToken();

  const headers = redditRequestHeaders(accessToken);

  const response = await fetch(
    SUBREDDIT_POST_COMMENTS_TOP(subredditParam, postIdParam),
    {
      headers: headers,
    }
  );

  if (!response.ok) {
    return NxResponse.fail(
      "Unable to fetch comments from Reddit.",
      {
        code: "REDDIT_COMMENTS_FAILED",
        details: `Reddit responded with status ${response.status}.`,
      },
      Status.BadGateway
    );
  }

  const data = await response.json();

  const results = data[1].data.children
    .filter(
      (child: any) => child.data.body && child.data.author !== "[deleted]"
    )
    .map((child: any) => child.data);

  return NxResponse.success(
    `Comments associated with postId ${postIdParam} was fetched successfully.`,
    results
  );
}