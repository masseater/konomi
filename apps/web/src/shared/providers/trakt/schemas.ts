import { Schema } from "effect";

/** @hime5 web.providers.trakt.schemas.ids */
const Ids = Schema.Struct({
  trakt: Schema.Int,
  slug: Schema.String.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.trakt.schemas.year */
const Year = Schema.Int.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.trakt.schemas.work */
const Work = Schema.Struct({ title: Schema.String, year: Year, ids: Ids });

/** @hime5 web.providers.trakt.schemas.episode */
const Episode = Schema.Struct({
  season: Schema.Int,
  number: Schema.Int,
  title: Schema.String.pipe(Schema.NullOr, Schema.optional),
  ids: Ids,
});

/** @hime5 web.providers.trakt.schemas.movie */
const MOVIE = { type: Schema.Literal("movie"), movie: Work };

/** @hime5 web.providers.trakt.schemas.show */
const SHOW = { type: Schema.Literal("show"), show: Work };

/** @hime5 web.providers.trakt.schemas.season */
const SEASON = { type: Schema.Literal("season"), show: Work };

/** @hime5 web.providers.trakt.schemas.episode-fields */
const EPISODE = { type: Schema.Literal("episode"), show: Work, episode: Episode };

/** @hime5 web.providers.trakt.schemas.watched-fields */
const WATCHED = { watched_at: Schema.String };

/** @hime5 web.providers.trakt.schemas.watched */
const Watched = Schema.Union([
  Schema.Struct({ ...WATCHED, ...MOVIE }),
  Schema.Struct({ ...WATCHED, ...EPISODE }),
]);

/** @hime5 web.providers.trakt.schemas.history */
export const History = Schema.Array(Watched);

/** @hime5 web.providers.trakt.schemas.rated-fields */
const RATED = { rated_at: Schema.String, rating: Schema.Int };

/** @hime5 web.providers.trakt.schemas.rated */
const Rated = Schema.Union([
  Schema.Struct({ ...RATED, ...MOVIE }),
  Schema.Struct({ ...RATED, ...SHOW }),
  Schema.Struct({ ...RATED, ...SEASON }),
  Schema.Struct({ ...RATED, ...EPISODE }),
]);

/** @hime5 web.providers.trakt.schemas.ratings */
export const Ratings = Schema.Array(Rated);

export type TraktWork = typeof Work.Type;

export type TraktEpisode = typeof Episode.Type;

export type TraktWatched = typeof Watched.Type;

export type TraktRated = typeof Rated.Type;
