import { Schema } from "effect";

/** @hime5 web.providers.apple-music.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.apple-music.schemas.play-params */
const PlayParams = Schema.Struct({ id: OptionalText, catalogId: OptionalText });

/** @hime5 web.providers.apple-music.schemas.genres */
const Genres = Schema.Array(Schema.String);

/** @hime5 web.providers.apple-music.schemas.song-attributes */
const SongAttributes = Schema.Struct({
  name: Schema.String,
  artistName: OptionalText,
  genreNames: Genres.pipe(Schema.NullOr, Schema.optional),
  durationInMillis: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  releaseDate: OptionalText,
  url: OptionalText,
  dateAdded: OptionalText,
  playParams: PlayParams.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.apple-music.schemas.song */
const Song = Schema.Struct({
  id: Schema.String,
  type: Schema.String,
  attributes: SongAttributes.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.apple-music.schemas.songs */
export const Songs = Schema.Struct({ data: Schema.Array(Song), next: OptionalText });

/** @hime5 web.providers.apple-music.schemas.storefront */
const Storefront = Schema.Struct({ id: Schema.String });

/** @hime5 web.providers.apple-music.schemas.storefronts */
export const Storefronts = Schema.Struct({ data: Schema.NonEmptyArray(Storefront) });

/** @hime5 web.providers.apple-music.schemas.recent */
const Recent = Schema.Array(Schema.String);

/** @hime5 web.providers.apple-music.schemas.cursor */
export const Cursor = Schema.Struct({
  storefront: Schema.optional(Schema.String),
  recent: Schema.optional(Recent),
  libraryAtMs: Schema.optional(Schema.Finite),
});

export type AppleSong = typeof Song.Type;
