import { Schema } from "effect";

/** @hime5 web.providers.spotify.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.spotify.schemas.next */
const Next = OptionalText;

/** @hime5 web.providers.spotify.schemas.spotify-url */
const SpotifyUrl = Schema.Struct({ spotify: OptionalText });

/** @hime5 web.providers.spotify.schemas.external-urls */
const ExternalUrls = SpotifyUrl.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.spotify.schemas.artist-ref */
const ArtistRef = Schema.Struct({
  id: OptionalText,
  name: Schema.String,
  external_urls: ExternalUrls,
});

/** @hime5 web.providers.spotify.schemas.album */
const Album = Schema.Struct({ release_date: OptionalText });

/** @hime5 web.providers.spotify.schemas.artists */
const Artists = Schema.Array(ArtistRef);

/** @hime5 web.providers.spotify.schemas.track */
const Track = Schema.Struct({
  id: OptionalText,
  type: OptionalText,
  name: Schema.String,
  duration_ms: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  external_urls: ExternalUrls,
  artists: Artists.pipe(Schema.NullOr, Schema.optional),
  album: Album.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.spotify.schemas.optional-track */
const OptionalTrack = Track.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.spotify.schemas.played */
const Played = Schema.Struct({ track: Track, played_at: Schema.String });

/** @hime5 web.providers.spotify.schemas.recently-played */
export const RecentlyPlayed = Schema.Struct({ items: Schema.Array(Played) });

/** @hime5 web.providers.spotify.schemas.saved */
const Saved = Schema.Struct({ added_at: Schema.String, track: Track });

/** @hime5 web.providers.spotify.schemas.saved-tracks */
export const SavedTracks = Schema.Struct({ items: Schema.Array(Saved), next: Next });

/** @hime5 web.providers.spotify.schemas.genres */
const Genres = Schema.Array(Schema.String);

/** @hime5 web.providers.spotify.schemas.artist */
const Artist = Schema.Struct({
  ...ArtistRef.fields,
  genres: Genres.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.spotify.schemas.artist-page */
const ArtistPage = Schema.Struct({ items: Schema.Array(Artist), next: Next });

/** @hime5 web.providers.spotify.schemas.followed-artists */
export const FollowedArtists = Schema.Struct({ artists: ArtistPage });

/** @hime5 web.providers.spotify.schemas.me */
export const Me = Schema.Struct({ id: Schema.String });

/** @hime5 web.providers.spotify.schemas.owner */
const Owner = Schema.Struct({ id: Schema.String });

/** @hime5 web.providers.spotify.schemas.playlist */
const Playlist = Schema.Struct({ id: Schema.String, name: Schema.String, owner: Owner });

/** @hime5 web.providers.spotify.schemas.playlists */
export const Playlists = Schema.Struct({ items: Schema.Array(Playlist), next: Next });

/** @hime5 web.providers.spotify.schemas.playlist-entry */
const PlaylistEntry = Schema.Struct({
  added_at: OptionalText,
  item: OptionalTrack,
  track: OptionalTrack,
});

/** @hime5 web.providers.spotify.schemas.playlist-items */
export const PlaylistItems = Schema.Struct({ items: Schema.Array(PlaylistEntry), next: Next });

export type SpotifyTrack = typeof Track.Type;
export type SpotifyArtistRef = typeof ArtistRef.Type;
export type SpotifyArtist = typeof Artist.Type;
export type SpotifyUrls = typeof ExternalUrls.Type;
export type SpotifyPlaylistEntry = typeof PlaylistEntry.Type;

export type SpotifyPlaylist = typeof Playlist.Type;
