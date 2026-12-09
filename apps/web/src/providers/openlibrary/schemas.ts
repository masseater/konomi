import { Schema } from "effect";

/** @hime5 web.providers.openlibrary.schemas.names */
const Names = Schema.String.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.openlibrary.schemas.work */
const Work = Schema.Struct({
  title: Schema.String,
  key: Schema.String,
  author_keys: Names,
  author_names: Names,
  first_publish_year: Schema.Int.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.openlibrary.schemas.entry */
const Entry = Schema.Struct({
  work: Work,
  logged_date: Schema.String.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.openlibrary.schemas.reading-log */
export const ReadingLog = Schema.Struct({ reading_log_entries: Schema.Array(Entry) });

export type OpenLibraryEntry = typeof Entry.Type;
