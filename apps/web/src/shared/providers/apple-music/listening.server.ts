import { Array as Arr, Effect, Option, pipe } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { freshOf } from "#/shared/providers/fresh";
import { listingOf } from "#/shared/providers/listing.server";
import { datedObservationsOf } from "#/shared/providers/observe";
import type { Fetched, Fetching, Observing } from "#/shared/providers/observe";
import { collectPages, pagesFor } from "#/shared/providers/paging.server";
import type { Observation, SubjectInput } from "#/shared/signal";

import { API, LIBRARY_LIMIT, RECENT_LIMIT } from "./api.ts";
import { songsFrom } from "./fetching.server.ts";
import { catalogIdOf, songOf } from "./subjects.ts";

/** @hime5 web.providers.apple-music.listening.first-page */
const FIRST_PAGE = 1;

/** @hime5 web.providers.apple-music.listening */
export type Listening = Fetching & Readonly<{ storefront: string }>;

/** @hime5 web.providers.apple-music.listening.recent */
export type Recent = Readonly<{ observations: readonly Observation[]; recent: readonly string[] }>;

const observeRecent = datedObservationsOf({
  kind: SIGNAL_KIND.consumed,
  subjectOf: (subject: SubjectInput) => Option.some(subject),
});

export const pullRecent =
  ({ headers, storefront, fetchedAt }: Listening) =>
  (previous: readonly string[]): Fetched<Recent> =>
    collectPages({
      pages: FIRST_PAGE,
      ...songsFrom(`${API}/me/recent/played/tracks?limit=${RECENT_LIMIT}`)(headers),
    }).pipe(
      Effect.map((songs) => {
        const recent = pipe(songs, Arr.map(catalogIdOf));
        const fresh = freshOf({ previous, current: recent });
        return {
          observations: pipe(
            songs,
            Arr.take(fresh.length),
            Arr.map((song) => songOf({ song, storefront })),
            Arr.getSomes,
            observeRecent(fetchedAt),
          ),
          recent,
        };
      }),
    );

export const pullLibrary = ({ headers, storefront, fetchedAt }: Listening): Observing =>
  listingOf({
    label: "library",
    source: songsFrom(`${API}/me/library/songs?limit=${LIBRARY_LIMIT}`),
  })(
    datedObservationsOf({
      kind: SIGNAL_KIND.collected,
      subjectOf: (song) => songOf({ song, storefront }),
      occurredAtOf: ({ attributes }) =>
        pipe(
          Option.fromNullishOr(attributes),
          Option.flatMap(({ dateAdded }) => Option.fromNullishOr(dateAdded)),
          Option.getOrUndefined,
        ),
    }),
  )({ headers, pages: pagesFor(false), fetchedAt });
