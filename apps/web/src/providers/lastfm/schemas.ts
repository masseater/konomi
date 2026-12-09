import { Schema } from "effect";

/** @hime5 web.providers.lastfm.schemas.artist */
const Artist = Schema.Struct({
  name: Schema.String,
  url: Schema.String.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.lastfm.schemas.scrobbled */
const Scrobbled = Schema.Struct({ uts: Schema.FiniteFromString });

/** @hime5 web.providers.lastfm.schemas.track */
const Track = Schema.Struct({
  name: Schema.String,
  url: Schema.String,
  artist: Artist,
  date: Scrobbled.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.lastfm.schemas.tracks */
const Tracks = Schema.Union([Schema.Array(Track), Track]);

/** @hime5 web.providers.lastfm.schemas.page-attr */
const PageAttr = Schema.Struct({
  page: Schema.FiniteFromString,
  totalPages: Schema.FiniteFromString,
});

/** @hime5 web.providers.lastfm.schemas.track-page */
const TrackPage = Schema.Struct({ track: Tracks, "@attr": PageAttr });

/** @hime5 web.providers.lastfm.schemas.recent-tracks */
export const RecentTracks = Schema.Struct({ recenttracks: TrackPage });

/** @hime5 web.providers.lastfm.schemas.loved-tracks */
export const LovedTracks = Schema.Struct({ lovedtracks: TrackPage });

/** @hime5 web.providers.lastfm.schemas.cursor */
export const Cursor = Schema.Struct({
  backfilled: Schema.Boolean,
  latestUts: Schema.optional(Schema.Int),
});

export type LastfmTrack = typeof Track.Type;
export type LastfmTrackPage = typeof TrackPage.Type;
