import { Option, pipe } from "effect";
import type { Schema } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { fetchJson } from "#/shared/providers/http.server";
import type { Headers } from "#/shared/providers/http.server";
import type { Listing } from "#/shared/providers/listing.server";
import { listingOf, sourceOf } from "#/shared/providers/listing.server";
import { datedObservationsOf } from "#/shared/providers/observe";
import type { Fetched, Observer } from "#/shared/providers/observe";

import { LIMIT } from "./api.ts";
import { Favorites, Following, Reactions, Request } from "./schemas.ts";
import { followedOf, noteOf } from "./subjects.ts";

export const call =
  (origin: string, path: string, userId: Option.Option<string>) =>
  <Item>({
    headers,
    schema,
  }: Readonly<{ headers: Headers; schema: Schema.Decoder<Item> }>): Fetched<Item> =>
    fetchJson({
      url: `${origin}/api/${path}`,
      headers,
      schema,
      post: {
        payload: Request,
        value: {
          limit: LIMIT,
          ...pipe(
            userId,
            Option.map((id) => ({ userId: id })),
            Option.getOrElse(() => ({})),
          ),
        },
      },
    });

export const listingsOf = (origin: string, id: string): readonly Listing[] => {
  const none = Option.none<string>();
  const mine = Option.some(id);
  const collected: Observer<(typeof Favorites.Type)[number]> = datedObservationsOf({
    kind: SIGNAL_KIND.collected,
    subjectOf: ({ note }) => Option.some(noteOf(origin)(note)),
    occurredAtOf: ({ createdAt }) => createdAt,
  });
  const endorsed: Observer<(typeof Reactions.Type)[number]> = datedObservationsOf({
    kind: SIGNAL_KIND.endorsed,
    subjectOf: ({ note }) => Option.some(noteOf(origin)(note)),
    occurredAtOf: ({ createdAt }) => createdAt,
  });
  const followed: Observer<(typeof Following.Type)[number]> = datedObservationsOf({
    kind: SIGNAL_KIND.followed,
    subjectOf: ({ followee }) =>
      pipe(Option.fromNullishOr(followee), Option.map(followedOf(origin))),
    occurredAtOf: ({ createdAt }) => createdAt,
  });
  const favoritesListing = listingOf({
    label: "i/favorites",
    source: sourceOf({
      first: "i/favorites",
      schema: Favorites,
      fetch: call(origin, "i/favorites", none),
      items: (items) => items,
    }),
  })(collected);
  const reactionsListing = listingOf({
    label: "users/reactions",
    source: sourceOf({
      first: "users/reactions",
      schema: Reactions,
      fetch: call(origin, "users/reactions", mine),
      items: (items) => items,
    }),
  })(endorsed);
  const followingListing = listingOf({
    label: "users/following",
    source: sourceOf({
      first: "users/following",
      schema: Following,
      fetch: call(origin, "users/following", mine),
      items: (items) => items,
    }),
  })(followed);
  return [favoritesListing, reactionsListing, followingListing];
};
