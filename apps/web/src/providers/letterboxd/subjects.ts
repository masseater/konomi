import { Array as Arr, Option, String as Str, pipe } from "effect";

import { SIGNAL_KIND } from "#/config";
import { epochOr } from "#/providers/observe";
import type { Observation, SubjectInput } from "#/signal";

import { LIKED, LIKED_RATING, WEB } from "./api.ts";
import type { LetterboxdEntry } from "./schemas.ts";

/** @hime5 web.providers.letterboxd.subjects.film-segment */
const FILM_SEGMENT = "film";
/** @hime5 web.providers.letterboxd.subjects.path-separator */
const PATH_SEPARATOR = "/";
/** @hime5 web.providers.letterboxd.subjects.next-segment */
const NEXT_SEGMENT = 1;
/** @hime5 web.providers.letterboxd.subjects.after-slug */
const AFTER_SLUG = 2;

const slugOf = (link: string): Option.Option<string> =>
  pipe(
    Option.some(link),
    Option.filter((raw) => URL.canParse(raw)),
    Option.map((raw) => Str.split(new URL(raw).pathname, PATH_SEPARATOR)),
    Option.flatMap((segments) =>
      pipe(
        Arr.findFirstIndex(segments, (segment) => segment === FILM_SEGMENT),
        Option.filter((index) => index + AFTER_SLUG < segments.length),
        Option.flatMap((index) => Arr.get(segments, index + NEXT_SEGMENT)),
      ),
    ),
    Option.filter(Str.isNonEmpty),
  );

const filmOf = (entry: LetterboxdEntry): Option.Option<SubjectInput> =>
  pipe(
    Option.all({
      title: Option.fromUndefinedOr(entry["letterboxd:filmTitle"]),
      slug: slugOf(entry.link),
    }),
    Option.map(({ title, slug }) => ({
      provider: "letterboxd" as const,
      externalId: slug,
      type: "movie" as const,
      title,
      url: `${WEB}/film/${slug}/`,
      credits: [],
      tags: Option.toArray(Option.fromUndefinedOr(entry["letterboxd:filmYear"])),
    })),
  );

const likedOf = (entry: LetterboxdEntry): boolean =>
  entry["letterboxd:memberLike"] === LIKED ||
  pipe(
    Option.fromUndefinedOr(entry["letterboxd:memberRating"]),
    Option.map(Number),
    Option.exists((rating) => rating >= LIKED_RATING),
  );

/** @hime5 web.providers.letterboxd.subjects.at */
type At = (text: string | undefined) => number;

const watchedAtOf = (entry: LetterboxdEntry): string | undefined =>
  pipe(
    Option.fromUndefinedOr(entry["letterboxd:watchedDate"]),
    Option.orElse(() => Option.fromUndefinedOr(entry.pubDate)),
    Option.getOrUndefined,
  );

const observationsFor =
  ({ entry, at }: Readonly<{ entry: LetterboxdEntry; at: At }>) =>
  (subject: SubjectInput): readonly Observation[] => {
    const watched: Observation = {
      kind: SIGNAL_KIND.consumed,
      subject,
      occurredAtMs: at(watchedAtOf(entry)),
    };
    const liked: Observation = {
      kind: SIGNAL_KIND.endorsed,
      subject,
      occurredAtMs: at(entry.pubDate),
    };
    return Arr.filter([watched, liked], ({ kind }) => kind === "consumed" || likedOf(entry));
  };

export const letterboxdObservationsOf =
  (fetchedAt: number) =>
  (entries: readonly LetterboxdEntry[]): readonly Observation[] => {
    const at = epochOr(fetchedAt);
    return pipe(
      entries,
      Arr.flatMap((entry) =>
        pipe(
          filmOf(entry),
          Option.map(observationsFor({ entry, at })),
          Option.getOrElse(() => []),
        ),
      ),
    );
  };
