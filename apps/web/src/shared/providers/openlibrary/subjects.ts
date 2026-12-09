import { Array as Arr, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import type { SignalKind } from "#/shared/config";
import { creatorFrom } from "#/shared/providers/creator-input";
import { epochOr } from "#/shared/providers/observe";
import { orEmpty, subjectIn, textTagsOf } from "#/shared/providers/subject-in";
import type { CreatorInput, Observation, SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { OpenLibraryEntry } from "./schemas.ts";

const authorOf: (author: readonly [string, string]) => CreatorInput = creatorFrom({
  provider: PROVIDER_ID.openlibrary,
})({
  externalId: ([key]) => key,
  title: ([, title]) => title,
  url: ([key]) => `${WEB}${key}`,
});

const authorsOf = (work: OpenLibraryEntry["work"]): readonly CreatorInput[] =>
  pipe(Arr.zip(orEmpty(work.author_keys), orEmpty(work.author_names)), Arr.map(authorOf));

const bookOf = (work: OpenLibraryEntry["work"]): SubjectInput =>
  subjectIn(PROVIDER_ID.openlibrary)({
    externalId: work.key,
    type: SUBJECT_TYPE.book,
    title: work.title,
    url: `${WEB}${work.key}`,
    credits: authorsOf(work),
    tags: textTagsOf(work.first_publish_year),
  });

const isoOf = (logged: string | null | undefined): string | undefined =>
  pipe(
    Option.fromNullishOr(logged),
    Option.map((text) => pipe(text, Str.replace(", ", "T"), Str.replaceAll("/", "-"))),
    Option.map((iso) => `${iso}Z`),
    Option.getOrUndefined,
  );

export const shelfObservationsOf =
  ({ kind, context }: Readonly<{ kind: SignalKind; context: string }>) =>
  (fetchedAt: number) =>
  (entries: readonly OpenLibraryEntry[]): readonly Observation[] => {
    const at = epochOr(fetchedAt);
    return pipe(
      entries,
      Arr.map((entry): Observation => ({
        kind,
        subject: bookOf(entry.work),
        occurredAtMs: at(isoOf(entry.logged_date)),
        context,
      })),
    );
  };
