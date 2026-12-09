import { Array as Arr, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, withRelations } from "#/shared/providers/creator-input";
import { textOr } from "#/shared/providers/non-blank";
import { subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { BlueskyPost, BlueskyProfile } from "./schemas.ts";

/** @hime5 web.providers.bluesky.subjects.path-separator */
const PATH_SEPARATOR = "/";

const personOf: (profile: BlueskyProfile) => CreatorInput = creatorFrom({
  provider: PROVIDER_ID.bluesky,
})({
  externalId: ({ did }) => did,
  title: ({ handle, displayName }) => textOr(handle)(displayName),
  url: ({ handle }) => `${WEB}/profile/${handle}`,
});

export const followedOf = (profile: BlueskyProfile): SubjectInput =>
  withRelations({ credits: [], tags: [] })(personOf(profile));

const postUrlOf = (post: BlueskyPost): string =>
  pipe(
    Str.split(post.uri, PATH_SEPARATOR),
    Arr.last,
    Option.map((rkey) => `${WEB}/profile/${post.author.handle}/post/${rkey}`),
    Option.getOrElse(() => `${WEB}/profile/${post.author.handle}`),
  );

export const postOf = (post: BlueskyPost): SubjectInput =>
  subjectIn(PROVIDER_ID.bluesky)({
    externalId: post.uri,
    type: SUBJECT_TYPE.post,
    text: Option.fromNullishOr(post.record.text),
    url: postUrlOf(post),
    publishedAt: post.record.createdAt,
    credits: [personOf(post.author)],
  });
