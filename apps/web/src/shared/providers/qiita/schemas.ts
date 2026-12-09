import { Schema } from "effect";

/** @hime5 web.providers.qiita.schemas.tag */
const Tag = Schema.Struct({ name: Schema.String });

/** @hime5 web.providers.qiita.schemas.author */
const Author = Schema.Struct({
  id: Schema.String,
  name: Schema.String.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.qiita.schemas.item */
const Item = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  url: Schema.String,
  created_at: Schema.String,
  tags: Schema.Array(Tag),
  user: Author,
});

/** @hime5 web.providers.qiita.schemas.items */
export const Items = Schema.Array(Item);

export type QiitaItem = typeof Item.Type;
