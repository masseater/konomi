import { Schema } from "effect";

/** @hime5 web.providers.myanimelist.schemas.genre */
const Genre = Schema.Struct({ name: Schema.String });

/** @hime5 web.providers.myanimelist.schemas.genres */
const Genres = Genre.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.myanimelist.schemas.season */
const Season = Schema.Struct({ year: Schema.Int }).pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.myanimelist.schemas.node */
const Node = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  genres: Genres,
  start_season: Season,
});

/** @hime5 web.providers.myanimelist.schemas.list-status */
const ListStatus = Schema.Struct({
  status: Schema.String.pipe(Schema.NullOr, Schema.optional),
  score: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  updated_at: Schema.String.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.myanimelist.schemas.entry */
const Entry = Schema.Struct({ node: Node, list_status: ListStatus });

/** @hime5 web.providers.myanimelist.schemas.next */
const Next = Schema.Struct({ next: Schema.String.pipe(Schema.NullOr, Schema.optional) });

/** @hime5 web.providers.myanimelist.schemas.paging */
const Paging = Next.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.myanimelist.schemas.user-list */
export const UserList = Schema.Struct({ data: Schema.Array(Entry), paging: Paging });

export type MalEntry = typeof Entry.Type;
