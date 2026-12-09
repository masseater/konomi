import { Schema } from "effect";

/** @hime5 web.providers.vrchat.schemas.tags */
const Tags = Schema.String.pipe(Schema.Array, Schema.optional);

/** @hime5 web.providers.vrchat.schemas.work */
const Work = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  authorId: Schema.optional(Schema.String),
  authorName: Schema.String,
  tags: Tags,
});

/** @hime5 web.providers.vrchat.schemas.friend */
const Friend = Schema.Struct({
  id: Schema.String,
  displayName: Schema.String,
});

/** @hime5 web.providers.vrchat.schemas.works */
export const Works = Schema.Array(Work);
/** @hime5 web.providers.vrchat.schemas.friends */
export const Friends = Schema.Array(Friend);

export type VrchatWork = typeof Work.Type;
export type VrchatFriend = typeof Friend.Type;
