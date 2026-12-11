import { Array as Arr, Duration, Match, Option, String as Str, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/config";
import { withoutRelations } from "#/providers/creator-input";
import { orEmpty, videoIn } from "#/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/signal";

import type { YoutubePlaylistItem, YoutubeSubscription, YoutubeVideo } from "./schemas.ts";

/** @hime5 web.providers.youtube.subjects.origin */
const ORIGIN = "https://www.youtube.com";
/** @hime5 web.providers.youtube.subjects.max-tags */
const MAX_TAGS = 10;
/** @hime5 web.providers.youtube.subjects.seconds-per-minute */
const SECONDS_PER_MINUTE = 60;
/** @hime5 web.providers.youtube.subjects.seconds-per-hour */
const SECONDS_PER_HOUR = 3600;
/** @hime5 web.providers.youtube.subjects.clock-separator */
const CLOCK_SEPARATOR = ":";
/** @hime5 web.providers.youtube.subjects.minute-second-parts */
const MINUTE_SECOND_PARTS = 2;
/** @hime5 web.providers.youtube.subjects.hour-minute-second-parts */
const HOUR_MINUTE_SECOND_PARTS = 3;
/** @hime5 web.providers.youtube.subjects.second-digits */
const SECOND_DIGITS = 2;

/** @hime5 web.providers.youtube.subjects.channel */
export type Channel = Readonly<{ id: string; title: string }>;

/** @hime5 web.providers.youtube.subjects.video-parts */
export type VideoParts = Readonly<{
  id: string;
  title: string;
  channel: Option.Option<Channel>;
  durationSec: Option.Option<number>;
  publishedAt: Option.Option<string>;
  tags: readonly string[];
}>;

const isAsciiDigit = (char: string): boolean => char >= "0" && char <= "9";

const isDigits = (text: string): boolean =>
  Str.isNonEmpty(text) && Arr.every(Str.split(text, ""), isAsciiDigit);

const isoSecondsOf = (text: string | null | undefined): Option.Option<number> =>
  pipe(
    Option.fromNullishOr(text),
    Option.flatMap(Duration.fromIso),
    Option.map(Duration.toSeconds),
  );

/** @hime5 web.providers.youtube.subjects.index-zero */
const INDEX_ZERO = 0;
/** @hime5 web.providers.youtube.subjects.index-one */
const INDEX_ONE = 1;
/** @hime5 web.providers.youtube.subjects.index-two */
const INDEX_TWO = 2;

const twoDigitSeconds = (parts: readonly string[], index: number): Option.Option<string> =>
  pipe(
    Arr.get(parts, index),
    Option.filter((value) => value.length === SECOND_DIGITS),
  );

export const clockSecondsOf = (text: string | null | undefined): Option.Option<number> =>
  pipe(
    Option.fromNullishOr(text),
    Option.map((value) => Str.split(value, CLOCK_SEPARATOR)),
    Option.filter(
      (parts) =>
        (parts.length === MINUTE_SECOND_PARTS || parts.length === HOUR_MINUTE_SECOND_PARTS) &&
        pipe(parts, Arr.every(isDigits)),
    ),
    Option.flatMap((parts) => {
      if (parts.length === MINUTE_SECOND_PARTS) {
        return pipe(
          Option.all({
            minutes: Arr.get(parts, INDEX_ZERO),
            seconds: twoDigitSeconds(parts, INDEX_ONE),
          }),
          Option.map(
            ({ minutes, seconds }) => Number(minutes) * SECONDS_PER_MINUTE + Number(seconds),
          ),
        );
      }
      return pipe(
        Option.all({
          hours: Arr.get(parts, INDEX_ZERO),
          minutes: Arr.get(parts, INDEX_ONE),
          seconds: twoDigitSeconds(parts, INDEX_TWO),
        }),
        Option.map(
          ({ hours, minutes, seconds }) =>
            Number(hours) * SECONDS_PER_HOUR +
            Number(minutes) * SECONDS_PER_MINUTE +
            Number(seconds),
        ),
      );
    }),
  );

const channelCreatorOf = ({ id, title }: Channel): CreatorInput => ({
  provider: PROVIDER_ID.youtube,
  type: SUBJECT_TYPE.channel,
  externalId: id,
  title,
  url: `${ORIGIN}/channel/${id}`,
});

export const channelOf = ({
  id,
  title,
}: Readonly<{
  id: string | null | undefined;
  title: string | null | undefined;
}>): Option.Option<Channel> =>
  Option.all({ id: Option.fromNullishOr(id), title: Option.fromNullishOr(title) });

const youtubeVideoOf = videoIn({ provider: PROVIDER_ID.youtube, watchUrl: `${ORIGIN}/watch?v=` });

export const videoSubjectOf = ({ channel, tags, ...parts }: VideoParts): SubjectInput =>
  youtubeVideoOf({
    ...parts,
    credits: pipe(channel, Option.map(channelCreatorOf), Option.toArray),
    tags: pipe(tags, Arr.take(MAX_TAGS)),
  });

const isVideo = (item: YoutubeVideo | YoutubePlaylistItem): item is YoutubeVideo => "id" in item;

const partsOf = (item: YoutubeVideo | YoutubePlaylistItem): Option.Option<VideoParts> =>
  Match.value(item).pipe(
    Match.when(isVideo, ({ id, snippet, contentDetails }) =>
      Option.some({
        id,
        title: snippet.title,
        channel: channelOf({ id: snippet.channelId, title: snippet.channelTitle }),
        durationSec: pipe(
          Option.fromNullishOr(contentDetails),
          Option.flatMap(({ duration }) => isoSecondsOf(duration)),
        ),
        publishedAt: Option.fromNullishOr(snippet.publishedAt),
        tags: orEmpty(snippet.tags),
      }),
    ),
    Match.orElse(({ snippet, contentDetails }) =>
      pipe(
        Option.all({
          id: Option.fromNullishOr(snippet.resourceId.videoId),
          channel: channelOf({
            id: snippet.videoOwnerChannelId,
            title: snippet.videoOwnerChannelTitle,
          }),
        }),
        Option.map(({ id, channel }) => ({
          id,
          title: snippet.title,
          channel: Option.some(channel),
          durationSec: Option.none(),
          publishedAt: pipe(
            Option.fromNullishOr(contentDetails),
            Option.flatMap(({ videoPublishedAt }) => Option.fromNullishOr(videoPublishedAt)),
          ),
          tags: [],
        })),
      ),
    ),
  );

export const videoOf = (item: YoutubeVideo | YoutubePlaylistItem): Option.Option<SubjectInput> =>
  pipe(partsOf(item), Option.map(videoSubjectOf));

export const subscribedChannelOf = ({
  snippet,
}: YoutubeSubscription): Option.Option<SubjectInput> =>
  pipe(
    channelOf({ id: snippet.resourceId.channelId, title: snippet.title }),
    Option.map(channelCreatorOf),
    Option.map(withoutRelations),
  );
