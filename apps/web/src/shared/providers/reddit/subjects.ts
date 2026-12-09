import { Array as Arr, Option, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, linkedBy } from "#/shared/providers/creator-input";
import { subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { RedditThing } from "./schemas.ts";

/** @hime5 web.providers.reddit.subjects.ms-per-second */
const MS_PER_SECOND = 1000;

const personOf = creatorFrom({ provider: PROVIDER_ID.reddit })(
  linkedBy({ idPrefix: "u/", urlBase: `${WEB}/user/` }),
);

const authorOf = (author: string): CreatorInput => personOf({ id: author, name: author });

export const thingOf = ({ data }: RedditThing): SubjectInput => {
  const url = pipe(
    Option.fromNullishOr(data.permalink),
    Option.map((permalink) => `${WEB}${permalink}`),
    Option.getOrElse(() => `${WEB}/by_id/${data.name}`),
  );
  const text = pipe(
    [data.title, data.link_title, data.body],
    Arr.map(Option.fromNullishOr),
    Arr.getSomes,
    Arr.head,
  );
  return subjectIn(PROVIDER_ID.reddit)({
    externalId: data.name,
    type: SUBJECT_TYPE.post,
    text,
    url,
    ...pipe(
      Option.fromNullishOr(data.created_utc),
      Option.map((seconds) => ({ publishedAtMs: seconds * MS_PER_SECOND })),
      Option.getOrElse(() => ({})),
    ),
    credits: pipe(
      Option.fromNullishOr(data.author),
      Option.filter((author) => author !== "[deleted]"),
      Option.map(authorOf),
      Option.toArray,
    ),
    tags: pipe(
      Option.fromNullishOr(data.subreddit),
      Option.map((subreddit) => `r/${subreddit}`),
      Option.toArray,
    ),
  });
};
