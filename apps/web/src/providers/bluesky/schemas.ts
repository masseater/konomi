import { Schema } from "effect";

/** @hime5 web.providers.bluesky.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.bluesky.schemas.login */
export const Login = Schema.Struct({ identifier: Schema.String, password: Schema.String });

/** @hime5 web.providers.bluesky.schemas.session */
export const Session = Schema.Struct({ accessJwt: Schema.String, did: Schema.String });

/** @hime5 web.providers.bluesky.schemas.profile */
const Profile = Schema.Struct({
  did: Schema.String,
  handle: Schema.String,
  displayName: OptionalText,
});

/** @hime5 web.providers.bluesky.schemas.post-record */
const PostRecord = Schema.Struct({ text: OptionalText, createdAt: OptionalText });

/** @hime5 web.providers.bluesky.schemas.post */
const Post = Schema.Struct({
  uri: Schema.String,
  author: Profile,
  record: PostRecord,
});

/** @hime5 web.providers.bluesky.schemas.likes */
export const Likes = Schema.Struct({
  feed: Schema.Array(Schema.Struct({ post: Post })),
  cursor: OptionalText,
});

/** @hime5 web.providers.bluesky.schemas.follows */
export const Follows = Schema.Struct({ follows: Schema.Array(Profile), cursor: OptionalText });

export type BlueskyPost = typeof Post.Type;
export type BlueskyProfile = typeof Profile.Type;
