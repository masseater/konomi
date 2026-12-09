import { Schema } from "effect";

import { MEDIA_TYPES } from "./api.ts";

/** @hime5 web.providers.anilist.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.anilist.schemas.query */
export const Query = Schema.Struct({
  query: Schema.String,
  variables: Schema.Struct({
    user: Schema.String,
    type: Schema.Literals(MEDIA_TYPES),
    page: Schema.Int,
  }),
});

/** @hime5 web.providers.anilist.schemas.title */
const Title = Schema.Struct({ romaji: OptionalText, native: OptionalText, english: OptionalText });

/** @hime5 web.providers.anilist.schemas.genres */
const Genres = Schema.String.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.anilist.schemas.media */
const Media = Schema.Struct({
  id: Schema.Int,
  siteUrl: Schema.String,
  type: Schema.Literals(MEDIA_TYPES),
  seasonYear: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  title: Title,
  genres: Genres,
});

/** @hime5 web.providers.anilist.schemas.entry */
const Entry = Schema.Struct({
  status: Schema.String,
  score: Schema.Finite.pipe(Schema.NullOr, Schema.optional),
  updatedAt: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  media: Media,
});

/** @hime5 web.providers.anilist.schemas.page-info */
const PageInfo = Schema.Struct({ hasNextPage: Schema.Boolean, currentPage: Schema.Int });

/** @hime5 web.providers.anilist.schemas.page */
const Page = Schema.Struct({ mediaList: Schema.Array(Entry), pageInfo: PageInfo });

/** @hime5 web.providers.anilist.schemas.media-list-page */
export const MediaListPage = Schema.Struct({ data: Schema.Struct({ Page }) });

export type AniListEntry = typeof Entry.Type;

export type AniListMedia = typeof Media.Type;
