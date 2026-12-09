import { Effect, Option } from "effect";

import { SIGNAL_KIND } from "#/config";
import type { SignalKind } from "#/config";
import { fetchJson } from "#/providers/http.server";
import { listingOf, pulledListings, sourceOf } from "#/providers/listing.server";
import type { Listing } from "#/providers/listing.server";
import { bearerHeadersOf } from "#/providers/oauth.server";
import { datedObservationsOf } from "#/providers/observe";
import { pullOf } from "#/providers/pull-of.server";

import { API, LIMIT, USER_AGENT } from "./api.ts";
import { Listing as ListingBody, Me } from "./schemas.ts";
import { thingOf } from "./subjects.ts";

const savedListingOf = (user: string, path: string, kind: SignalKind): Listing => {
  const source = sourceOf({
    first: `${API}/user/${user}/${path}?limit=${LIMIT}&raw_json=1`,
    schema: ListingBody,
    items: ({ data }) => data.children,
    next: { cursor: "after", cursorOf: ({ data }) => Option.fromNullishOr(data.after) },
  });
  return listingOf({ label: path, source })(
    datedObservationsOf({ kind, subjectOf: (thing) => Option.some(thingOf(thing)) }),
  );
};

export const pullReddit = pullOf({
  provider: "reddit",
  cursor: "backfilled",
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* reddit() {
      const headers = { ...(yield* bearerHeadersOf(credential)), "User-Agent": USER_AGENT };
      const { name } = yield* fetchJson({ url: `${API}/api/v1/me`, headers, schema: Me });
      const user = encodeURIComponent(name);
      return yield* pulledListings([
        savedListingOf(user, "upvoted", SIGNAL_KIND.endorsed),
        savedListingOf(user, "saved", SIGNAL_KIND.collected),
      ])({ headers, pages, fetchedAt });
    }),
});
