import { Array as Arr, Option, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom } from "#/shared/providers/creator-input";
import { textOr } from "#/shared/providers/non-blank";
import { datedObservationsOf, followedCreatorsAt } from "#/shared/providers/observe";
import type { Observer } from "#/shared/providers/observe";
import { plainTextOf } from "#/shared/providers/post-title";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, ListingKind, SubjectInput } from "#/shared/signal";

import type { MastodonAccount, MastodonStatus } from "./schemas.ts";

const accountOf: (account: MastodonAccount) => CreatorInput = creatorFrom({
  provider: PROVIDER_ID.mastodon,
})({
  externalId: ({ url }) => url,
  title: ({ acct, display_name: displayName }) => textOr(acct)(displayName),
  url: ({ url }) => url,
});

export const followObservationsOf = followedCreatorsAt(accountOf);

const statusOf = (status: MastodonStatus): SubjectInput => {
  const url = pipe(
    Option.fromNullishOr(status.url),
    Option.getOrElse(() => status.uri),
  );
  return subjectIn(PROVIDER_ID.mastodon)({
    externalId: status.uri,
    type: SUBJECT_TYPE.post,
    text: pipe(Option.fromNullishOr(status.content), Option.map(plainTextOf)),
    url,
    publishedAt: status.created_at,
    credits: [accountOf(status.account)],
    tags: pipe(
      orEmpty(status.tags),
      Arr.map(({ name }) => name),
    ),
  });
};

export const statusObservationsOf = (kind: ListingKind): Observer<MastodonStatus> =>
  datedObservationsOf({ kind, subjectOf: (status) => Option.some(statusOf(status)) });
