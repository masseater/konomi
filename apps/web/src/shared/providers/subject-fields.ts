import { Function as Fn, Option, Record as Rec, pipe } from "effect";

import type { SubjectType } from "#/shared/config";
import { parsedEpoch } from "#/shared/providers/epoch";

/** @hime5 web.providers.subject-fields.units-per-second */
const UNITS_PER_SECOND = { seconds: 1, millis: 1000 } as const;

/** @hime5 web.providers.subject-fields.binary */
const BINARY = 2;

export type DurationUnit = keyof typeof UNITS_PER_SECOND;

export const durationOf: {
  (unit: DurationUnit): (duration: Option.Option<number>) => Readonly<{ durationSec?: number }>;
  (duration: Option.Option<number>, unit: DurationUnit): Readonly<{ durationSec?: number }>;
} = Fn.dual(
  BINARY,
  (duration: Option.Option<number>, unit: DurationUnit): Readonly<{ durationSec?: number }> =>
    pipe(
      duration,
      Option.map((units) => ({ durationSec: Math.round(units / UNITS_PER_SECOND[unit]) })),
      Option.getOrElse(() => ({})),
    ),
);

export const publishedOf = (date: Option.Option<string>): Readonly<{ publishedAtMs?: number }> =>
  pipe(
    parsedEpoch(date),
    Option.map((publishedAtMs) => ({ publishedAtMs })),
    Option.getOrElse(() => ({})),
  );

/** @hime5 web.providers.subject-fields.arity */
const ARITY = 3;

export const subjectTypeOf: {
  (
    types: Readonly<Record<string, SubjectType>>,
    fallback: SubjectType,
  ): (key: string) => SubjectType;
  (key: string, types: Readonly<Record<string, SubjectType>>, fallback: SubjectType): SubjectType;
} = Fn.dual(
  ARITY,
  (key: string, types: Readonly<Record<string, SubjectType>>, fallback: SubjectType): SubjectType =>
    pipe(
      Rec.get(types, key),
      Option.getOrElse(() => fallback),
    ),
);
