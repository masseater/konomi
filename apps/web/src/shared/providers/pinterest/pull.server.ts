import { Effect, Option } from "effect";

import { listingOf, sourceOf } from "#/shared/providers/listing.server";
import { bearerHeadersOf } from "#/shared/providers/oauth.server";
import { pullOf } from "#/shared/providers/pull-of.server";

import { API, LIMIT } from "./api.ts";
import { Pins } from "./schemas.ts";
import { pinObservationsOf } from "./subjects.ts";

/** @hime5 web.providers.pinterest.pull.first */
const FIRST = `${API}/pins?page_size=${LIMIT}`;

const pins = listingOf({
  label: "pins",
  source: sourceOf({
    first: FIRST,
    schema: Pins,
    items: ({ items }) => items,
    next: { cursor: "bookmark", cursorOf: ({ bookmark }) => Option.fromNullishOr(bookmark) },
  }),
})(pinObservationsOf);

export const pullPinterest = pullOf({
  provider: "pinterest",
  cursor: "backfilled",
  observe: ({ credential, pages, fetchedAt }) =>
    bearerHeadersOf(credential).pipe(
      Effect.flatMap((headers) => pins({ headers, pages, fetchedAt })),
    ),
});
