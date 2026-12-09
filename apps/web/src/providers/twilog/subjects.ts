import { Option } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/config";
import { creatorFrom } from "#/providers/creator-input";
import { textOr } from "#/providers/non-blank";
import { datedObservationsOf } from "#/providers/observe";
import type { Observer } from "#/providers/observe";
import { subjectIn } from "#/providers/subject-in";
import type { CreatorInput, ListingKind, SubjectInput } from "#/signal";

import type { TwilogLog } from "./schemas.ts";

/** @hime5 web.providers.twilog.subjects.x-origin */
const X_ORIGIN = "https://x.com";

const authorOf: (log: TwilogLog) => CreatorInput = creatorFrom({ provider: PROVIDER_ID.twilog })({
  externalId: ({ authorId }) => `@${authorId}`,
  title: ({ authorId, authorName }) => textOr(authorId)(authorName),
  url: ({ authorId }) => `${X_ORIGIN}/${authorId}`,
});

const postOf = (log: TwilogLog): SubjectInput =>
  subjectIn(PROVIDER_ID.twilog)({
    externalId: log.contentUrl,
    type: SUBJECT_TYPE.post,
    text: Option.fromNullishOr(log.content),
    url: log.contentUrl,
    publishedAt: log.createdAt,
    credits: [authorOf(log)],
  });

export const logObservationsOf = (kind: ListingKind): Observer<TwilogLog> =>
  datedObservationsOf({
    kind,
    subjectOf: (log) => Option.some(postOf(log)),
    occurredAtOf: ({ createdAt }) => createdAt,
  });
