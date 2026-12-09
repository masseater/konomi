import { Schema } from "effect";

/** @hime5 web.providers.twitch.schemas.users */
export const Users = Schema.Struct({ data: Schema.Array(Schema.Struct({ id: Schema.String })) });

/** @hime5 web.providers.twitch.schemas.followed */
const Followed = Schema.Struct({
  broadcaster_id: Schema.String,
  broadcaster_login: Schema.String,
  broadcaster_name: Schema.String,
  followed_at: Schema.String,
});

/** @hime5 web.providers.twitch.schemas.pagination */
const Pagination = Schema.Struct({ cursor: Schema.String.pipe(Schema.NullOr, Schema.optional) });

/** @hime5 web.providers.twitch.schemas.followed-channels */
export const FollowedChannels = Schema.Struct({
  data: Schema.Array(Followed),
  pagination: Pagination.pipe(Schema.NullOr, Schema.optional),
});

export type TwitchFollowed = typeof Followed.Type;
