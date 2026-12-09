import { Match, Option } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import type { SignalKind } from "#/shared/config";
import { listingOf, pulledListings, sourceOf } from "#/shared/providers/listing.server";
import type { Listing } from "#/shared/providers/listing.server";
import { datedObservationsOf } from "#/shared/providers/observe";
import type { Observer } from "#/shared/providers/observe";
import { urlAdvancing } from "#/shared/providers/url-with";

import { VideoPage } from "./schemas.ts";
import type { VideoEntry } from "./schemas.ts";
import { stampOf, videoSubjectOf } from "./subjects.ts";

/** @hime5 web.providers.niconico.videos.api-origin */
const API_ORIGIN = "https://nvapi.nicovideo.jp";
/** @hime5 web.providers.niconico.videos.page-size */
const PAGE_SIZE = 100;
/** @hime5 web.providers.niconico.videos.first-page */
const FIRST_PAGE = 1;

export const apiUrlOf = (path: string): string => `${API_ORIGIN}${path}`;

const pageUrl = (path: string, page: number): string =>
  `${apiUrlOf(path)}?page=${page}&pageSize=${PAGE_SIZE}`;

export const firstPageUrl = (path: string): string => pageUrl(path, FIRST_PAGE);

export const stampedVideosOf = ({
  kind,
  context,
}: Readonly<{ kind: SignalKind; context?: string | undefined }>): Observer<VideoEntry> =>
  datedObservationsOf({
    kind,
    subjectOf: (entry) => Option.some(videoSubjectOf(entry)),
    occurredAtOf: stampOf,
    contextOf: () => Option.fromUndefinedOr(context),
  });

const videoListing = ({ path, kind }: Readonly<{ path: string; kind: SignalKind }>): Listing =>
  listingOf({
    label: path,
    source: sourceOf({
      first: pageUrl(path, FIRST_PAGE),
      schema: VideoPage,
      items: ({ data }) => data.items,
      next: {
        follow: ({ data }, url) =>
          Match.value(data.hasNext === true).pipe(
            Match.when(true, () =>
              Option.some(urlAdvancing(url, { param: "page", step: FIRST_PAGE })),
            ),
            Match.orElse(() => Option.none<string>()),
          ),
      },
    }),
  })(stampedVideosOf({ kind }));

export const pullVideos = pulledListings([
  videoListing({ path: "/v1/users/me/watch/history", kind: SIGNAL_KIND.consumed }),
  videoListing({ path: "/v1/users/me/likes", kind: SIGNAL_KIND.endorsed }),
]);
