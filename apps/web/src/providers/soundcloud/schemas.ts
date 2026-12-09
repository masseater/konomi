import { Schema } from "effect";

/** @hime5 web.providers.soundcloud.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.soundcloud.schemas.optional-int */
const OptionalInt = Schema.Int.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.soundcloud.schemas.user */
const User = Schema.Struct({
  id: Schema.Int,
  username: Schema.String,
  permalink_url: Schema.String,
});

/** @hime5 web.providers.soundcloud.schemas.track */
const Track = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  permalink_url: Schema.String,
  full_duration: OptionalInt,
  duration: OptionalInt,
  genre: OptionalText,
  tag_list: OptionalText,
  display_date: OptionalText,
  created_at: OptionalText,
  user: User.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.soundcloud.schemas.playlist */
const Playlist = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  permalink_url: Schema.String,
  genre: OptionalText,
  tag_list: OptionalText,
  user: User.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.soundcloud.schemas.next */
const Next = OptionalText;

/** @hime5 web.providers.soundcloud.schemas.optional-track */
const OptionalTrack = Track.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.soundcloud.schemas.played */
const Played = Schema.Struct({ played_at: Schema.Finite, track: OptionalTrack });

/** @hime5 web.providers.soundcloud.schemas.play-history */
export const PlayHistory = Schema.Struct({ collection: Schema.Array(Played), next_href: Next });

/** @hime5 web.providers.soundcloud.schemas.track-like */
const TrackLike = Schema.Struct({ created_at: OptionalText, track: OptionalTrack });

/** @hime5 web.providers.soundcloud.schemas.track-likes */
export const TrackLikes = Schema.Struct({ collection: Schema.Array(TrackLike), next_href: Next });

/** @hime5 web.providers.soundcloud.schemas.playlist-like */
const PlaylistLike = Schema.Struct({
  created_at: OptionalText,
  playlist: Playlist.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.soundcloud.schemas.playlist-likes */
export const PlaylistLikes = Schema.Struct({
  collection: Schema.Array(PlaylistLike),
  next_href: Next,
});

/** @hime5 web.providers.soundcloud.schemas.followings */
export const Followings = Schema.Struct({ collection: Schema.Array(User), next_href: Next });

/** @hime5 web.providers.soundcloud.schemas.me */
export const Me = Schema.Struct({ id: Schema.Int });

export type SoundcloudUser = typeof User.Type;
export type SoundcloudTrack = typeof Track.Type;
export type SoundcloudPlaylist = typeof Playlist.Type;
