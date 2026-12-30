import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "~/shared/lib/constants";
import { NxResponse } from "~/shared/lib/next/nx-response";
import Log from "~/shared/utils/terminal-logger";

import { verifyFirebaseSessionCookie } from "./shared/lib/firebase/verify-session-cookie";

const whiteListedEndpoints = [
  "/api/feeds/valid",
  "/api/picks/valid",
  "/api/users/update-sync",
  "/api/users/get-sync",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Allow this specific path to bypass proxy logic
  if (whiteListedEndpoints.includes(pathname)) {
    Log.info(`Whitelisted endpoint hit: ${pathname}`);
    return NextResponse.next();
  }

  const cookieStore = await cookies();
  const authSessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!authSessionToken) {
    if (request.nextUrl.pathname.startsWith("/api/")) {
      return NxResponse.fail(
        "No authentication session found.",
        {
          code: "NO_AUTH_SESSION_FOUND",
          details: "No authentication session found.",
        },
        401
      );
    }
    return NextResponse.redirect(new URL("/", request.url));
  }
  try {
    const decodeUserDetails =
      await verifyFirebaseSessionCookie(authSessionToken);
    const userId = decodeUserDetails.sub;
    if (userId) {
      request.headers.set("userId", userId);
    }
  } catch (err) {
    Log.fatal("Failed authorization on proxy", err);
    return NxResponse.fail(
      "Unable to verify credentials.",
      {
        code: "VERIFICATION_FAILED",
        details: "Unable to verify credentials.",
      },
      401
    );
  }

  return NextResponse.next({
    request: {
      headers: request.headers,
    },
  });
}

// NOTE: /admin and /api/admin/* are deliberately NOT matched — the admin
// console authenticates via ADMIN_AUTHORIZATION_CODE (see .changes/admin-route.md),
// not Firebase session cookies.
export const config = {
  matcher: [
    // Views
    "/dashboard",
    "/feeds/:feedId/edit",
    "/picks/:pickId/edit",
    // Picks Routes
    "/api/picks",
    "/api/picks/:pickId/add-video",
    "/api/picks/:pickId/delete",
    "/api/picks/:pickId/remove-video",
    "/api/picks/:pickId/update",
    // Feeds Routes
    "/api/feeds",
    "/api/feeds/:feedId",
    "/api/feeds/:feedId/channel",
    "/api/feeds/:feedId/delete",
    "/api/feeds/:feedId/playlist",
    "/api/feeds/:feedId/subreddit",
    "/api/feeds/:feedId/podcast",
    "/api/feeds/:feedId/update",
    // Podcasr Routes
    "/api/podcast",
    // YouTube Routes
    "/api/youtube/video",
    "/api/youtube/playlists",
    // User Routes
    "/api/logout",
    // User sync
    "/api/users/sync",
  ],
};