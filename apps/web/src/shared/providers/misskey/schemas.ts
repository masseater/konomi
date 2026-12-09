import { Schema } from "effect";

/** @hime5 web.providers.misskey.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.misskey.schemas.user */
const User = Schema.Struct({
  id: Schema.String,
  username: Schema.String,
  host: OptionalText,
  name: OptionalText,
});

/** @hime5 web.providers.misskey.schemas.tags */
const Tags = Schema.String.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.misskey.schemas.note */
const Note = Schema.Struct({
  id: Schema.String,
  createdAt: Schema.String,
  text: OptionalText,
  user: User,
  tags: Tags,
});

/** @hime5 web.providers.misskey.schemas.favorites */
export const Favorites = Schema.Array(Schema.Struct({ createdAt: Schema.String, note: Note }));

/** @hime5 web.providers.misskey.schemas.reaction */
const Reaction = Schema.Struct({ createdAt: Schema.String, type: OptionalText, note: Note });

/** @hime5 web.providers.misskey.schemas.reactions */
export const Reactions = Schema.Array(Reaction);

/** @hime5 web.providers.misskey.schemas.followee */
const Followee = User.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.misskey.schemas.following */
export const Following = Schema.Array(
  Schema.Struct({ createdAt: Schema.String, followee: Followee }),
);

/** @hime5 web.providers.misskey.schemas.me */
export const Me = Schema.Struct({ id: Schema.String });

/** @hime5 web.providers.misskey.schemas.request */
export const Request = Schema.Struct({ limit: Schema.Int, userId: Schema.optional(Schema.String) });

export type MisskeyNote = typeof Note.Type;

export type MisskeyUser = typeof User.Type;
