import { Schema } from "effect";

/** @hime5 web.providers.vocadb.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.vocadb.schemas.users */
export const Users = Schema.Struct({
  items: Schema.Array(Schema.Struct({ id: Schema.Int, name: Schema.String })),
});

/** @hime5 web.providers.vocadb.schemas.artist */
const Artist = Schema.Struct({ id: Schema.Int, name: Schema.String });

/** @hime5 web.providers.vocadb.schemas.credit */
const Credit = Schema.Struct({
  artist: Artist.pipe(Schema.NullOr, Schema.optional),
  categories: OptionalText,
});

/** @hime5 web.providers.vocadb.schemas.credits */
const Credits = Credit.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.vocadb.schemas.song */
const Song = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  lengthSeconds: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  publishDate: OptionalText,
  songType: OptionalText,
  artists: Credits,
});

/** @hime5 web.providers.vocadb.schemas.rated */
const Rated = Schema.Struct({ date: Schema.String, rating: Schema.String, song: Song });

/** @hime5 web.providers.vocadb.schemas.rated-songs */
export const RatedSongs = Schema.Struct({ items: Schema.Array(Rated) });

export type VocaDbCredit = typeof Credit.Type;

export type VocaDbRated = typeof Rated.Type;
