import { Array as Arr, Match, Option, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, linkedBy } from "#/shared/providers/creator-input";
import { videoIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import type { VideoEntry } from "./schemas.ts";

/** @hime5 web.providers.niconico.subjects.watch-url */
const WATCH_URL = "https://www.nicovideo.jp/watch/";
/** @hime5 web.providers.niconico.subjects.user-url */
const USER_URL = "https://www.nicovideo.jp/user/";
/** @hime5 web.providers.niconico.subjects.channel-url */
const CHANNEL_URL = "https://ch.nicovideo.jp/";

export const personOf = creatorFrom({ provider: PROVIDER_ID.niconico })(
  linkedBy({ idPrefix: "", urlBase: USER_URL }),
);

const channelOf = creatorFrom({ provider: PROVIDER_ID.niconico, type: SUBJECT_TYPE.channel })(
  linkedBy({ idPrefix: "", urlBase: CHANNEL_URL }),
);

const ownerOf = ({ video }: VideoEntry): readonly CreatorInput[] => {
  const owner = Option.fromNullishOr(video.owner);
  const id = pipe(
    owner,
    Option.flatMap((found) => Option.fromNullishOr(found.id)),
  );
  const name = pipe(
    owner,
    Option.flatMap((found) => Option.fromNullishOr(found.name)),
  );
  const ownerType = pipe(
    owner,
    Option.flatMap((found) => Option.fromNullishOr(found.ownerType)),
    Option.getOrElse(() => "user"),
  );
  return pipe(
    Option.all({ id, name }),
    Option.map((named) =>
      Match.value(ownerType).pipe(
        Match.when("channel", () => channelOf(named)),
        Match.orElse(() => personOf(named)),
      ),
    ),
    Arr.fromOption,
  );
};

const nicoVideoOf = videoIn({ provider: PROVIDER_ID.niconico, watchUrl: WATCH_URL });

export const videoSubjectOf = (entry: VideoEntry): SubjectInput =>
  nicoVideoOf({
    id: entry.video.id,
    title: entry.video.title,
    durationSec: Option.fromNullishOr(entry.video.duration),
    publishedAt: Option.fromNullishOr(entry.video.registeredAt),
    credits: ownerOf(entry),
  });

export const stampOf = (entry: VideoEntry): string | undefined =>
  pipe(
    [entry.lastViewedAt, entry.likedAt, entry.addedAt],
    Arr.map(Option.fromNullishOr),
    Option.firstSomeOf,
    Option.getOrUndefined,
  );
