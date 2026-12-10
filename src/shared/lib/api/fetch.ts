// TODO: Retry, throttle, cancel after 10 seconds

import Log from "~/shared/utils/terminal-logger";

type EndpointPrefixes =
  | "picks"
  | "feeds"
  | "users"
  | "logout"
  | "youtube"
  | "feedback"
  | "podcast"
  | "reddit";
export type EndpointURL = `/${EndpointPrefixes}${string}`;

import type { ApiResponse } from "../next/nx-response";
import type { Status } from "~/shared/utils/http-status";

async function fetchApi<T = any>(endpoint: EndpointURL, options?: RequestInit) {
  const URL = `${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}`;

  const response: Promise<ApiResponse<T>> = fetch(URL, options)
    .then(async (res) => {
      if (!res.ok) {
        Log.fail(`Request to ${URL} failed with status ${res.status}.`);

        const body = (await res
          .json()
          .catch(() => undefined)) as ApiResponse<T> | undefined;

        if (body) {
          return body;
        }

        return {
          success: false,
          message: `Request failed with status ${res.status}.`,
          data: null,
          error: {
            code: "HTTP_ERROR",
            details: `Request to ${URL} failed with status ${res.status}.`,
          },
          meta: {
            statusCode: res.status as Status,
            timestamp: new Date().toISOString(),
          },
        };
      }

      return res.json() as Promise<ApiResponse<T>>;
    })
    .catch((err) => {
      Log.fatal(`Failed on ${URL}`, err);
      return undefined as unknown as ApiResponse<T>;
    });

  const awaitedResponse = await response;

  if (!awaitedResponse?.success) {
    Log.fail("An error occurred while fetching the data.");
  }

  return response;
}

export default fetchApi;