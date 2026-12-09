import { Schema } from "effect";

/** @hime5 web.providers.annict.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.annict.schemas.query */
export const Query = Schema.Struct({
  query: Schema.String,
  variables: Schema.Struct({ after: Schema.NullOr(Schema.String) }),
});

/** @hime5 web.providers.annict.schemas.page-info */
const PageInfo = Schema.Struct({ hasNextPage: Schema.Boolean, endCursor: OptionalText });

/** @hime5 web.providers.annict.schemas.work */
const Work = Schema.Struct({
  annictId: Schema.Int,
  title: Schema.String,
  seasonYear: Schema.Int.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.annict.schemas.episode */
const Episode = Schema.Struct({
  annictId: Schema.Int,
  numberText: OptionalText,
  title: OptionalText,
});

/** @hime5 web.providers.annict.schemas.record */
const Record = Schema.Struct({
  createdAt: Schema.String,
  ratingState: OptionalText,
  episode: Episode,
  work: Work,
});

/** @hime5 web.providers.annict.schemas.status */
const Status = Schema.Struct({ state: Schema.String, createdAt: Schema.String });

/** @hime5 web.providers.annict.schemas.entry */
const Entry = Schema.Struct({ work: Work, status: Status.pipe(Schema.NullOr, Schema.optional) });

/** @hime5 web.providers.annict.schemas.records */
const Records = Schema.Struct({ nodes: Schema.Array(Record), pageInfo: PageInfo });

/** @hime5 web.providers.annict.schemas.entries */
const Entries = Schema.Struct({ nodes: Schema.Array(Entry), pageInfo: PageInfo });

/** @hime5 web.providers.annict.schemas.records-response */
export const RecordsResponse = Schema.Struct({
  data: Schema.Struct({ viewer: Schema.Struct({ records: Records }) }),
});

/** @hime5 web.providers.annict.schemas.entries-response */
export const EntriesResponse = Schema.Struct({
  data: Schema.Struct({ viewer: Schema.Struct({ libraryEntries: Entries }) }),
});

export type AnnictRecord = typeof Record.Type;
export type AnnictEntry = typeof Entry.Type;
export type AnnictWork = typeof Work.Type;
