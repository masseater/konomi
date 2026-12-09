import { Array as Arr, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, withoutRelations } from "#/shared/providers/creator-input";
import { publishedOf, durationOf } from "#/shared/providers/subject-fields";
import { subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import type { SoundcloudPlaylist, SoundcloudTrack, SoundcloudUser } from "./schemas.ts";

/** @hime5 web.providers.soundcloud.subjects.tag */
const TAG = /"(?<quoted>[^"]+)"|(?<bare>\S+)/gu;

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
    Option.map((text) => Arr.fromIterable(Str.matchAll(TAG)(text))),
    Option.map(
      Arr.map(({ groups }) =>
        pipe(
          Option.fromUndefinedOr(groups),
          Option.flatMap(({ quoted, bare }) =>
            Option.orElse(Option.fromUndefinedOr(quoted), () => Option.fromUndefinedOr(bare)),
          ),
        ),
      ),
    ),
    Option.map(Arr.getSomes),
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
