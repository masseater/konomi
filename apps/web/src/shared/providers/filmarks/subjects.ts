import { Array as Arr, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/shared/config";
import type { SubjectType } from "#/shared/config";
import { subjectTypeOf } from "#/shared/providers/subject-fields";
import type { Observation, SubjectInput } from "#/shared/signal";

import { LIKED_SCORE, WANTED, WATCHED, WEB } from "./api.ts";
import type { Card } from "./cards.ts";

/** @hime5 web.providers.filmarks.subjects.produced-year */
const PRODUCED_YEAR = /(?<year>\d{4})年製作/u;
/** @hime5 web.providers.filmarks.subjects.separator */
const SEPARATOR = "/";
/** @hime5 web.providers.filmarks.subjects.section */
const SECTION = 1;

const typeOf = (path: string): SubjectType =>
  pipe(
    Str.split(path, SEPARATOR),
    Arr.get(SECTION),
    Option.getOrElse(() => ""),
    subjectTypeOf({ movies: "movie" }, SUBJECT_TYPE.series),
  );

const yearOf = (label: string): readonly string[] =>
  pipe(
    Option.fromNullishOr(PRODUCED_YEAR.exec(label)),
    Option.flatMap((match) => Option.fromNullishOr(match.groups)),
    Option.flatMap(({ year }) => Option.fromNullishOr(year)),
    Option.toArray,
  );

const workOf = (card: Card): SubjectInput => ({
  provider: PROVIDER_ID.filmarks,
  externalId: pipe(
    Str.split(card.path, SEPARATOR),
    Arr.filter(Str.isNonEmpty),
    Arr.join(SEPARATOR),
  ),
  type: typeOf(card.path),
  title: card.title,
  url: `${WEB}${card.path}`,
  credits: [],
  tags: yearOf(card.label),
});

export const markObservationsOf =
  (fetchedAt: number) =>
  (card: Card): readonly Observation[] => {
    const subject = workOf(card);
    const watched: Observation = {
      kind: SIGNAL_KIND.collected,
      subject,
      occurredAtMs: fetchedAt,
      context: WATCHED,
    };
    const liked: Observation = { kind: SIGNAL_KIND.endorsed, subject, occurredAtMs: fetchedAt };
    return Arr.filter(
      [watched, liked],
      ({ kind }) =>
        kind === "collected" || Option.exists(card.score, (score) => score >= LIKED_SCORE),
    );
  };

export const clipObservationOf =
  (fetchedAt: number) =>
  (card: Card): Observation => ({
    kind: SIGNAL_KIND.collected,
    subject: workOf(card),
    occurredAtMs: fetchedAt,
    context: WANTED,
  });
