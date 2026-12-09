import { Schema } from "effect";

/** @hime5 web.providers.hatena.schemas.optional-text */
const OptionalText = Schema.optional(Schema.String);

/** @hime5 web.providers.hatena.schemas.subjects */
const Subjects = Schema.Union([Schema.String, Schema.Array(Schema.String)]);

/** @hime5 web.providers.hatena.schemas.bookmark */
const Bookmark = Schema.Struct({
  title: OptionalText,
  link: Schema.String,
  description: OptionalText,
  "dc:date": OptionalText,
  "dc:subject": Schema.optional(Subjects),
});

/** @hime5 web.providers.hatena.schemas.bookmarks */
const Bookmarks = Schema.Struct({ item: Bookmark.pipe(Schema.Array, Schema.optional) });

/** @hime5 web.providers.hatena.schemas.bookmark-feed */
export const BookmarkFeed = Schema.Struct({ "rdf:RDF": Bookmarks });

export type HatenaBookmark = typeof Bookmark.Type;
