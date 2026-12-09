import { Schema } from "effect";

/** @hime5 web.providers.letterboxd.schemas.optional-text */
const OptionalText = Schema.optional(Schema.String);

/** @hime5 web.providers.letterboxd.schemas.entry */
const Entry = Schema.Struct({
  link: Schema.String,
  pubDate: OptionalText,
  "letterboxd:watchedDate": OptionalText,
  "letterboxd:filmTitle": OptionalText,
  "letterboxd:filmYear": OptionalText,
  "letterboxd:memberRating": OptionalText,
  "letterboxd:memberLike": OptionalText,
});

/** @hime5 web.providers.letterboxd.schemas.channel */
const Channel = Schema.Struct({ item: Entry.pipe(Schema.Array, Schema.optional) });

/** @hime5 web.providers.letterboxd.schemas.diary-feed */
export const DiaryFeed = Schema.Struct({ rss: Schema.Struct({ channel: Channel }) });

export type LetterboxdEntry = typeof Entry.Type;
