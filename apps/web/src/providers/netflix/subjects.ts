import { Array as Arr, Option, String as Str, pipe } from "effect";

import type { Observation } from "#/signal";

import { ACTIVITY_COLUMN, AUTOPLAYED, HISTORY_COLUMN, MIN_WATCHED_SEC } from "./api.ts";
import type { ActivityRow, HistoryRow } from "./schemas.ts";
import { isBlank, textOf, netflixSubjectOf } from "./titles.ts";

/** @hime5 web.providers.netflix.subjects.seconds-per-minute */
const SECONDS_PER_MINUTE = 60;
/** @hime5 web.providers.netflix.subjects.seconds-per-hour */
const SECONDS_PER_HOUR = 3600;
/** @hime5 web.providers.netflix.subjects.unreadable */
const UNREADABLE = 0;
/** @hime5 web.providers.netflix.subjects.clock-separator */
const CLOCK_SEPARATOR = ":";
/** @hime5 web.providers.netflix.subjects.clock-parts */
const CLOCK_PARTS = 3;

/** @hime5 web.providers.netflix.subjects.digits */
const DIGITS = "0123456789";

const isDigits = (text: string): boolean =>
  Str.isNonEmpty(text) &&
  pipe(
    Str.split(text, ""),
    Arr.every((char) => Str.includes(char)(DIGITS)),
  );

const secondsOf = (duration: string): number =>
  pipe(
    Str.split(Str.trim(duration), CLOCK_SEPARATOR),
    Option.some,
    Option.filter((parts) => parts.length === CLOCK_PARTS && pipe(parts, Arr.every(isDigits))),
    Option.map(
      ([hours, minutes, seconds]) =>
        Number(hours) * SECONDS_PER_HOUR + Number(minutes) * SECONDS_PER_MINUTE + Number(seconds),
    ),
    Option.getOrElse(() => UNREADABLE),
  );

const utcEpochOf = (startedAt: string): number =>
  Date.parse(`${pipe(Str.trim(startedAt), Str.replace(" ", "T"))}Z`);

const watchedInFull =
  (profile: string) =>
  (row: ActivityRow): boolean =>
    isBlank(row[ACTIVITY_COLUMN.supplemental]) &&
    !Str.includes(AUTOPLAYED)(textOf(row[ACTIVITY_COLUMN.attributes])) &&
    secondsOf(row[ACTIVITY_COLUMN.duration]) >= MIN_WATCHED_SEC &&
    (Str.isEmpty(profile) || row[ACTIVITY_COLUMN.profile] === profile);

export const activityObservationsOf = ({
  rows,
  profile,
}: Readonly<{ rows: readonly ActivityRow[]; profile: string }>): readonly Observation[] =>
  pipe(
    rows,
    Arr.filter(watchedInFull(profile)),
    Arr.map((row) => ({
      kind: "consumed" as const,
      subject: netflixSubjectOf(row[ACTIVITY_COLUMN.title]),
      occurredAtMs: utcEpochOf(row[ACTIVITY_COLUMN.startedAt]),
    })),
    Arr.filter(({ occurredAtMs }) => Number.isFinite(occurredAtMs)),
  );

export const historyObservationsOf = ({
  rows,
  epochs,
}: Readonly<{ rows: readonly HistoryRow[]; epochs: readonly number[] }>): readonly Observation[] =>
  pipe(
    rows,
    Arr.zip(epochs),
    Arr.map(([row, occurredAtMs]) => ({
      kind: "consumed" as const,
      subject: netflixSubjectOf(row[HISTORY_COLUMN.title]),
      occurredAtMs,
    })),
  );

export const historyDatesOf = (rows: readonly HistoryRow[]): readonly string[] =>
  pipe(
    rows,
    Arr.map((row) => row[HISTORY_COLUMN.date]),
  );
