/** @hime5 web.providers.listenbrainz.api */
export const API = "https://api.listenbrainz.org/1";
/** @hime5 web.providers.listenbrainz.api.musicbrainz */
export const MUSICBRAINZ = "https://musicbrainz.org";
/** @hime5 web.providers.listenbrainz.api.limit */
export const LIMIT = 100;
/** @hime5 web.providers.listenbrainz.api.loved */
export const LOVED = 1;
/** @hime5 web.providers.listenbrainz.api.field */
export const FIELD = { user: "user" } as const;
/** @hime5 web.providers.listenbrainz.api.headers */
export const HEADERS = {
  "User-Agent": "konomi (self-hosted; https://github.com/masseater/konomi)",
} as const;
