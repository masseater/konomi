import { Array as Arr, DateTime, Match, Number as Num, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SIGNAL_KIND } from "#/config";
import { cellOf } from "#/providers/export-cell";
import { observationsOf } from "#/providers/observe";
import { splitTitleSubjectOf } from "#/providers/title-subject";

import { MIN_WATCHED_SEC, NOT_VIEWING, STORE_SEARCH, VIEWING_COLUMN } from "./api.ts";
import type { HourlyViewingRow, SessionViewingRow, ViewingRow } from "./schemas.ts";

/** @hime5 web.providers.prime-video.subjects.ms-per-second */
const MS_PER_SECOND = 1000;
/** @hime5 web.providers.prime-video.subjects.season */
const SEASON = /^(?:season|staffel|saison|temporada|シーズン)\s*\d+|^第\s*\d+\s*(?:期|シーズン)/iu;
/** @hime5 web.providers.prime-video.subjects.separator */
const SEPARATOR = /\s*[:：]\s*|\s+-\s+/u;
/** @hime5 web.providers.prime-video.subjects.utc-suffix */
const UTC_SUFFIX = "utc";
/** @hime5 web.providers.prime-video.subjects.start */
const START = 0;
/** @hime5 web.providers.prime-video.subjects.date-time-parts */
const DATE_TIME_PARTS = 2;
/** @hime5 web.providers.prime-video.subjects.date-parts */
const DATE_PARTS = 3;
/** @hime5 web.providers.prime-video.subjects.time-parts */
const TIME_PARTS = 3;
/** @hime5 web.providers.prime-video.subjects.min-short-digits */
const MIN_SHORT_DIGITS = 1;
/** @hime5 web.providers.prime-video.subjects.max-short-digits */
const MAX_SHORT_DIGITS = 2;
/** @hime5 web.providers.prime-video.subjects.year-digits */
const YEAR_DIGITS = 4;
/** @hime5 web.providers.prime-video.subjects.two-digits */
const TWO_DIGITS = 2;
/** @hime5 web.providers.prime-video.subjects.date-separator */
const DATE_SEPARATOR = "/";
/** @hime5 web.providers.prime-video.subjects.time-separator */
const TIME_SEPARATOR = ":";
/** @hime5 web.providers.prime-video.subjects.space */
const SPACE = " ";
/** @hime5 web.providers.prime-video.subjects.first-month */
const FIRST_MONTH = 1;
/** @hime5 web.providers.prime-video.subjects.unmetered */
const UNMETERED = 0;
/** @hime5 web.providers.prime-video.subjects.series-name-parts */
const SERIES_NAME_PARTS = 1;

const isAsciiDigit = (char: string): boolean => char >= "0" && char <= "9";

const isDigitsInRange = (text: string, min: number, max: number): boolean =>
  Num.between(text.length, { minimum: min, maximum: max }) &&
  Arr.every(Str.split(text, ""), isAsciiDigit);

const stripUtcSuffix = (text: string): string => {
  const trimmed = Str.trim(text);
  if (Str.endsWith(UTC_SUFFIX)(Str.toLowerCase(trimmed))) {
    return Str.trim(Str.slice(START, trimmed.length - UTC_SUFFIX.length)(trimmed));
  }
  return trimmed;
};

const isoEpochOf = (text: string): Option.Option<number> =>
  pipe(
    text,
    stripUtcSuffix,
    Str.replace(SPACE, "T"),
    DateTime.make,
    Option.map(DateTime.toEpochMillis),
  );

/** @hime5 web.providers.prime-video.subjects.index-zero */
const INDEX_ZERO = 0;
/** @hime5 web.providers.prime-video.subjects.index-one */
const INDEX_ONE = 1;
/** @hime5 web.providers.prime-video.subjects.index-two */
const INDEX_TWO = 2;

const playbackHourEpochOf = (text: string): Option.Option<number> => {
  const parts = pipe(Str.split(Str.trim(text), SPACE), Arr.filter(Str.isNonEmpty));
  if (parts.length !== DATE_TIME_PARTS) {
    return Option.none();
  }
  return pipe(
    Option.all({
      datePart: Arr.get(parts, INDEX_ZERO),
      timePart: Arr.get(parts, INDEX_ONE),
    }),
    Option.flatMap(({ datePart, timePart }) => {
      const dateParts = Str.split(datePart, DATE_SEPARATOR);
      const timeParts = Str.split(timePart, TIME_SEPARATOR);
      if (dateParts.length !== DATE_PARTS || timeParts.length !== TIME_PARTS) {
        return Option.none();
      }
      return Option.all({
        month: Option.filter(Arr.get(dateParts, INDEX_ZERO), (value) =>
          isDigitsInRange(value, MIN_SHORT_DIGITS, MAX_SHORT_DIGITS),
        ),
        day: Option.filter(Arr.get(dateParts, INDEX_ONE), (value) =>
          isDigitsInRange(value, MIN_SHORT_DIGITS, MAX_SHORT_DIGITS),
        ),
        year: Option.filter(Arr.get(dateParts, INDEX_TWO), (value) =>
          isDigitsInRange(value, YEAR_DIGITS, YEAR_DIGITS),
        ),
        hour: Option.filter(Arr.get(timeParts, INDEX_ZERO), (value) =>
          isDigitsInRange(value, MIN_SHORT_DIGITS, MAX_SHORT_DIGITS),
        ),
        minute: Option.filter(Arr.get(timeParts, INDEX_ONE), (value) =>
          isDigitsInRange(value, TWO_DIGITS, TWO_DIGITS),
        ),
        second: Option.filter(Arr.get(timeParts, INDEX_TWO), (value) =>
          isDigitsInRange(value, TWO_DIGITS, TWO_DIGITS),
        ),
      });
    }),
    Option.map(({ year, month, day, hour, minute, second }) =>
      Date.UTC(
        Number(year),
        Number(month) - FIRST_MONTH,
        Number(day),
        Number(hour),
        Number(minute),
        Number(second),
      ),
    ),
    Option.filter(Number.isFinite),
  );
};

const isSession = (row: ViewingRow): row is SessionViewingRow => VIEWING_COLUMN.startedAt in row;

const sessionStartedAtOf = (row: SessionViewingRow): Option.Option<number> =>
  pipe(cellOf(row[VIEWING_COLUMN.startedAt]), Option.flatMap(isoEpochOf));

const hourlyStartedAtOf = (row: HourlyViewingRow): Option.Option<number> =>
  pipe(cellOf(row[VIEWING_COLUMN.playbackHour]), Option.flatMap(playbackHourEpochOf));

const startedAtOf = (row: ViewingRow): Option.Option<number> =>
  Match.value(row).pipe(Match.when(isSession, sessionStartedAtOf), Match.orElse(hourlyStartedAtOf));

const typeOf = (row: ViewingRow): Option.Option<string> =>
  Match.value(row).pipe(
    Match.when(isSession, (session) => cellOf(session[VIEWING_COLUMN.material])),
    Match.orElse((hourly) => cellOf(hourly[VIEWING_COLUMN.videoType])),
  );

const isViewing = (row: ViewingRow): boolean =>
  pipe(
    typeOf(row),
    Option.match({
      onNone: () => true,
      onSome: (type) =>
        pipe(
          NOT_VIEWING,
          Arr.every((excluded) => excluded !== Str.toLowerCase(type)),
        ),
    }),
  );

const sessionSecondsOf = (row: SessionViewingRow, startedAtMs: number): Option.Option<number> =>
  pipe(
    cellOf(row[VIEWING_COLUMN.endedAt]),
    Option.flatMap(isoEpochOf),
    Option.map((endedAtMs) => (endedAtMs - startedAtMs) / MS_PER_SECOND),
  );

const sessionLongEnough = (row: SessionViewingRow, startedAtMs: number): boolean =>
  pipe(
    cellOf(row[VIEWING_COLUMN.secondsViewed]),
    Option.map(Number),
    Option.filter(Number.isFinite),
    Option.map((seconds) =>
      pipe(
        Option.some(seconds),
        Option.filter((viewed) => viewed > UNMETERED),
        Option.orElse(() => sessionSecondsOf(row, startedAtMs)),
      ),
    ),
    Option.match({
      onNone: () => true,
      onSome: Option.match({
        onNone: () => true,
        onSome: (seconds) => seconds >= MIN_WATCHED_SEC,
      }),
    }),
  );

const watchedLongEnough = (row: ViewingRow, startedAtMs: number): boolean =>
  !isSession(row) || sessionLongEnough(row, startedAtMs);

const searchUrlOf = (query: string): string =>
  `${STORE_SEARCH}?k=${encodeURIComponent(query)}&i=instant-video`;

const titleSubjectOf = splitTitleSubjectOf({
  provider: PROVIDER_ID.primeVideo,
  separator: SEPARATOR,
  isSeries: (parts) =>
    pipe(
      Arr.drop(parts, SERIES_NAME_PARTS),
      Arr.some((part) => SEASON.test(part)),
    ),
  searchUrlOf,
});

export const viewingObservationsOf = observationsOf(SIGNAL_KIND.consumed)((row: ViewingRow) =>
  Option.all({
    title: cellOf(row[VIEWING_COLUMN.title]),
    occurredAtMs: startedAtOf(row),
  }).pipe(
    Option.filter(({ occurredAtMs }) => isViewing(row) && watchedLongEnough(row, occurredAtMs)),
    Option.map(({ title, occurredAtMs }) => ({
      subject: titleSubjectOf(title),
      occurredAtMs,
    })),
  ),
);
