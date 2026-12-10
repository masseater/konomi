import { Array as Arr, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/config";
import { creatorFrom, withoutRelations } from "#/providers/creator-input";
import { publishedOf, durationOf } from "#/providers/subject-fields";
import { subjectIn } from "#/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/signal";

import type { SoundcloudPlaylist, SoundcloudTrack, SoundcloudUser } from "./schemas.ts";

/** @hime5 web.providers.soundcloud.subjects.quote */
const QUOTE = '"';
/** @hime5 web.providers.soundcloud.subjects.start */
const START = 0;
/** @hime5 web.providers.soundcloud.subjects.step */
const STEP = 1;

const isSpace = (char: string): boolean => Str.isEmpty(Str.trim(char));

const tokenizeTagList = (text: string): readonly string[] => {
  const tokens: string[] = [];
  let cursor = START;
  while (cursor < text.length) {
    while (cursor < text.length && isSpace(Str.slice(cursor, cursor + STEP)(text))) {
      cursor += STEP;
    }
    if (cursor >= text.length) {
      break;
    }
    if (text[cursor] === QUOTE) {
      const close = text.indexOf(QUOTE, cursor + STEP);
      if (close > cursor + STEP) {
        tokens.push(Str.slice(cursor + STEP, close)(text));
        cursor = close + STEP;
        continue;
      }
      if (close === cursor + STEP) {
        cursor = close + STEP;
        continue;
      }
    }
    const tokenStart = cursor;
    while (cursor < text.length && !isSpace(Str.slice(cursor, cursor + STEP)(text))) {
      cursor += STEP;
    }
    tokens.push(Str.slice(tokenStart, cursor)(text));
  }
  return tokens;
};

const userOf: (user: SoundcloudUser) => CreatorInput = creatorFrom({
  provider: PROVIDER_ID.soundcloud,
})({
  externalId: ({ id }) => String(id),
  title: ({ username }) => username,
  url: ({ permalink_url: url }) => url,
});

const creditsOf = (user: SoundcloudUser | null | undefined): readonly CreatorInput[] =>
  pipe(Option.fromNullishOr(user), Option.map(userOf), Option.toArray);

const tagListOf = (tagList: string | null | undefined): readonly string[] =>
  pipe(
    Option.fromNullishOr(tagList),
    Option.map(tokenizeTagList),
    Option.getOrElse((): readonly string[] => []),
  );

const tagsOf = (
  item: Readonly<{ genre?: string | null | undefined; tag_list?: string | null | undefined }>,
): readonly string[] =>
  pipe(
    [...pipe(Option.fromNullishOr(item.genre), Option.toArray), ...tagListOf(item.tag_list)],
    Arr.map(Str.trim),
    Arr.filter(Str.isNonEmpty),
    Arr.dedupe,
  );

const soundcloud = subjectIn(PROVIDER_ID.soundcloud);

const durationMsOf = (track: SoundcloudTrack): Option.Option<number> =>
  Option.orElse(Option.fromNullishOr(track.full_duration), () =>
    Option.fromNullishOr(track.duration),
  );

const releasedOf = (track: SoundcloudTrack): Option.Option<string> =>
  Option.orElse(Option.fromNullishOr(track.display_date), () =>
    Option.fromNullishOr(track.created_at),
  );

const entityOf =
  (type: typeof SUBJECT_TYPE.track | typeof SUBJECT_TYPE.playlist) =>
  (item: SoundcloudTrack | SoundcloudPlaylist) =>
    ({
      externalId: String(item.id),
      type,
      title: item.title,
      url: item.permalink_url,
      credits: creditsOf(item.user),
      tags: tagsOf(item),
    }) as const;

export const trackOf = (track: SoundcloudTrack): SubjectInput =>
  soundcloud({
    ...entityOf(SUBJECT_TYPE.track)(track),
    ...durationOf(durationMsOf(track), "millis"),
    ...publishedOf(releasedOf(track)),
  });

export const playlistOf = (playlist: SoundcloudPlaylist): SubjectInput =>
  soundcloud(entityOf(SUBJECT_TYPE.playlist)(playlist));

export const followedUserOf = (user: SoundcloudUser): SubjectInput =>
  withoutRelations(userOf(user));
