import { Match, Option, pipe } from "effect";

import { SUBJECT_TYPE } from "#/shared/config";
import { postTitleOf } from "#/shared/providers/post-title";
import { durationOf, publishedOf } from "#/shared/providers/subject-fields";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

export const subjectIn =
  (provider: SubjectInput["provider"]) =>
  ({
    credits = [],
    tags = [],
    ...subject
  }: Readonly<
    Omit<SubjectInput, "provider" | "title" | "credits" | "tags"> &
      Partial<Pick<SubjectInput, "credits" | "tags">> &
      ({ title: string } | { text: Option.Option<string>; publishedAt?: string | null | undefined })
  >): SubjectInput => {
    if ("text" in subject) {
      const { text, publishedAt, ...rest } = subject;
      return {
        provider,
        ...rest,
        title: postTitleOf({ text, fallback: rest.url }),
        ...publishedOf(Option.fromNullishOr(publishedAt)),
        credits,
        tags,
      };
    }
    return { provider, ...subject, credits, tags };
  };

export const textTagsOf = (value: number | string | null | undefined): readonly string[] =>
  pipe(Option.fromNullishOr(value), Option.map(String), Option.toArray);

export const orEmpty = <Item>(items: readonly Item[] | null | undefined): readonly Item[] =>
  pipe(
    Option.fromNullishOr(items),
    Option.getOrElse((): readonly Item[] => []),
  );

export const seriesOrBook = (
  anime: boolean,
): typeof SUBJECT_TYPE.series | typeof SUBJECT_TYPE.book =>
  Match.value(anime).pipe(
    Match.when(true, () => SUBJECT_TYPE.series),
    Match.orElse(() => SUBJECT_TYPE.book),
  );

export const videoIn =
  ({ provider, watchUrl }: Readonly<{ provider: SubjectInput["provider"]; watchUrl: string }>) =>
  ({
    id,
    durationSec,
    publishedAt,
    ...rest
  }: Readonly<{
    id: string;
    title: string;
    durationSec: Option.Option<number>;
    publishedAt: Option.Option<string>;
    credits: readonly CreatorInput[];
    tags?: readonly string[];
  }>): SubjectInput =>
    subjectIn(provider)({
      externalId: id,
      type: SUBJECT_TYPE.video,
      url: `${watchUrl}${id}`,
      ...durationOf(durationSec, "seconds"),
      ...publishedOf(publishedAt),
      ...rest,
    });
