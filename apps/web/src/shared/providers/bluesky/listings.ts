import { Option } from "effect";
import type { Schema } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import type { SignalKind } from "#/shared/config";
import { listingOf, sourceOf } from "#/shared/providers/listing.server";
import type { Listing } from "#/shared/providers/listing.server";
import { datedObservationsOf } from "#/shared/providers/observe";
import type { SubjectInput } from "#/shared/signal";

import { LIMIT, SERVICE } from "./api.ts";
import { Follows, Likes } from "./schemas.ts";
import { followedOf, postOf } from "./subjects.ts";

const pageUrl = (method: string, did: string): string =>
  `${SERVICE}/${method}?actor=${encodeURIComponent(did)}&limit=${LIMIT}`;

const cursoredListing =
  <Body extends Readonly<{ cursor?: string | null | undefined }>, Item>({
    method,
    kind,
    schema,
    itemsOf,
    subjectOf,
  }: Readonly<{
    method: string;
    kind: SignalKind;
    schema: Schema.Decoder<Body>;
    itemsOf: (body: Body) => readonly Item[];
    subjectOf: (item: Item) => Option.Option<SubjectInput>;
  }>) =>
  (did: string): Listing => {
    const source = sourceOf({
      first: pageUrl(method, did),
      schema,
      items: itemsOf,
      next: { cursor: "cursor", cursorOf: ({ cursor }) => Option.fromNullishOr(cursor) },
    });
    return listingOf({ label: method, source })(datedObservationsOf({ kind, subjectOf }));
  };

export const likesOf = cursoredListing({
  method: "app.bsky.feed.getActorLikes",
  kind: SIGNAL_KIND.endorsed,
  schema: Likes,
  itemsOf: ({ feed }) => feed,
  subjectOf: ({ post }) => Option.some(postOf(post)),
});

export const followsOf = cursoredListing({
  method: "app.bsky.graph.getFollows",
  kind: SIGNAL_KIND.followed,
  schema: Follows,
  itemsOf: ({ follows }) => follows,
  subjectOf: (followed) => Option.some(followedOf(followed)),
});
