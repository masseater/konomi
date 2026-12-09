import { Schema } from "effect";

/** @hime5 web.providers.niconico.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.niconico.schemas.owner */
const Owner = Schema.Struct({ ownerType: OptionalText, id: OptionalText, name: OptionalText });

/** @hime5 web.providers.niconico.schemas.video */
const Video = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  registeredAt: OptionalText,
  duration: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  owner: Owner.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.niconico.schemas.video-item */
const VideoItem = Schema.Struct({
  video: Video,
  lastViewedAt: OptionalText,
  likedAt: OptionalText,
  addedAt: OptionalText,
});

/** @hime5 web.providers.niconico.schemas.video-items */
const VideoItems = Schema.Array(VideoItem);

/** @hime5 web.providers.niconico.schemas.video-page */
export const VideoPage = Schema.Struct({
  data: Schema.Struct({ items: VideoItems, hasNext: Schema.optional(Schema.Boolean) }),
});

/** @hime5 web.providers.niconico.schemas.mylist-summaries */
const MylistSummaries = Schema.Array(Schema.Struct({ id: Schema.Int, name: Schema.String }));

/** @hime5 web.providers.niconico.schemas.mylist-index */
export const MylistIndex = Schema.Struct({ data: Schema.Struct({ mylists: MylistSummaries }) });

/** @hime5 web.providers.niconico.schemas.mylist */
const Mylist = Schema.Struct({ items: VideoItems });

/** @hime5 web.providers.niconico.schemas.mylist-page */
export const MylistPage = Schema.Struct({ data: Schema.Struct({ mylist: Mylist }) });

/** @hime5 web.providers.niconico.schemas.followed-users */
const FollowedUsers = Schema.Array(Schema.Struct({ id: Schema.Int, nickname: Schema.String }));

/** @hime5 web.providers.niconico.schemas.following-page */
export const FollowingPage = Schema.Struct({ data: Schema.Struct({ items: FollowedUsers }) });

export type VideoEntry = typeof VideoItem.Type;
