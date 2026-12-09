import { Schema } from "effect";

/** @hime5 web.providers.twilog.schemas.log */
const Log = Schema.Struct({
  authorId: Schema.String,
  authorName: Schema.String.pipe(Schema.NullOr, Schema.optional),
  content: Schema.String.pipe(Schema.NullOr, Schema.optional),
  contentUrl: Schema.String,
  createdAt: Schema.String,
});

/** @hime5 web.providers.twilog.schemas.meta */
const Meta = Schema.Struct({ page: Schema.Int, maxPage: Schema.Int });

/** @hime5 web.providers.twilog.schemas.posts */
export const Posts = Schema.fromJsonString(Schema.Struct({ logs: Schema.Array(Log), meta: Meta }));

export type TwilogLog = typeof Log.Type;
