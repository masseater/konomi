import { Schema } from "effect";

/** @hime5 web.providers.youtube.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.youtube.schemas.next */
const Next = OptionalText;

/** @hime5 web.providers.youtube.schemas.tags */
const Tags = Schema.Array(Schema.String);

/** @hime5 web.providers.youtube.schemas.video-snippet */
const VideoSnippet = Schema.Struct({
  title: Schema.String,
  channelId: OptionalText,
  channelTitle: OptionalText,
  publishedAt: OptionalText,
  tags: Tags.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.youtube.schemas.video-details */
const VideoDetails = Schema.Struct({ duration: OptionalText });

/** @hime5 web.providers.youtube.schemas.video */
const Video = Schema.Struct({
  id: Schema.String,
  snippet: VideoSnippet,
  contentDetails: VideoDetails.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.youtube.schemas.videos */
export const Videos = Schema.Struct({ items: Schema.Array(Video), nextPageToken: Next });

/** @hime5 web.providers.youtube.schemas.resource-id */
const ResourceId = Schema.Struct({ channelId: OptionalText, videoId: OptionalText });

/** @hime5 web.providers.youtube.schemas.subscription-snippet */
const SubscriptionSnippet = Schema.Struct({
  title: Schema.String,
  publishedAt: OptionalText,
  resourceId: ResourceId,
});

/** @hime5 web.providers.youtube.schemas.subscription */
const Subscription = Schema.Struct({ snippet: SubscriptionSnippet });

/** @hime5 web.providers.youtube.schemas.subscriptions */
export const Subscriptions = Schema.Struct({
  items: Schema.Array(Subscription),
  nextPageToken: Next,
});

/** @hime5 web.providers.youtube.schemas.playlist-snippet */
const PlaylistSnippet = Schema.Struct({ title: Schema.String });

/** @hime5 web.providers.youtube.schemas.playlist */
const Playlist = Schema.Struct({ id: Schema.String, snippet: PlaylistSnippet });

/** @hime5 web.providers.youtube.schemas.playlists */
export const Playlists = Schema.Struct({ items: Schema.Array(Playlist), nextPageToken: Next });

/** @hime5 web.providers.youtube.schemas.item-snippet */
const ItemSnippet = Schema.Struct({
  title: Schema.String,
  publishedAt: OptionalText,
  videoOwnerChannelId: OptionalText,
  videoOwnerChannelTitle: OptionalText,
  resourceId: ResourceId,
});

/** @hime5 web.providers.youtube.schemas.item-details */
const ItemDetails = Schema.Struct({ videoPublishedAt: OptionalText });

/** @hime5 web.providers.youtube.schemas.playlist-item */
const PlaylistItem = Schema.Struct({
  snippet: ItemSnippet,
  contentDetails: ItemDetails.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.youtube.schemas.playlist-items */
export const PlaylistItems = Schema.Struct({
  items: Schema.Array(PlaylistItem),
  nextPageToken: Next,
});

/** @hime5 web.providers.youtube.schemas.history */
const History = Schema.Array(Schema.String);

/** @hime5 web.providers.youtube.schemas.cursor */
export const Cursor = Schema.Struct({
  backfilled: Schema.Boolean,
  playlistsAtMs: Schema.optional(Schema.Finite),
  history: Schema.optional(History),
});

export type YoutubeVideo = typeof Video.Type;
export type YoutubeSubscription = typeof Subscription.Type;
export type YoutubePlaylistItem = typeof PlaylistItem.Type;
