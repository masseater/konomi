import { Array as Arr, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/shared/config";
import { epochOr } from "#/shared/providers/observe";
import { subjectIn } from "#/shared/providers/subject-in";
import type { Observation, SubjectInput } from "#/shared/signal";

import type { HatenaBookmark } from "./schemas.ts";

const tagsOf = (subject: HatenaBookmark["dc:subject"]): readonly string[] =>
  pipe(
    Option.fromUndefinedOr(subject),
    Option.map((found): readonly string[] => Arr.ensure(found)),
    Option.getOrElse((): readonly string[] => []),
  );

const contextOf = (description: HatenaBookmark["description"]): Readonly<{ context?: string }> =>
  pipe(
    Option.fromUndefinedOr(description),
    Option.filter(Str.isNonEmpty),
    Option.map((context) => ({ context })),
    Option.getOrElse(() => ({})),
  );

const pageOf = (bookmark: HatenaBookmark): SubjectInput =>
  subjectIn(PROVIDER_ID.hatena)({
    externalId: bookmark.link,
    type: SUBJECT_TYPE.page,
    text: Option.fromNullishOr(bookmark.title),
    url: bookmark.link,
    tags: tagsOf(bookmark["dc:subject"]),
  });

const observationOf =
  (at: (text: string | undefined) => number) =>
  (bookmark: HatenaBookmark): Observation => ({
    kind: SIGNAL_KIND.collected,
    subject: pageOf(bookmark),
    occurredAtMs: at(bookmark["dc:date"]),
    ...contextOf(bookmark.description),
  });

export const hatenaObservationsOf =
  (fetchedAt: number) =>
  (bookmarks: readonly HatenaBookmark[]): readonly Observation[] => {
    const observe = observationOf(epochOr(fetchedAt));
    return pipe(bookmarks, Arr.map(observe));
  };
