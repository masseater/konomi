/** @hime5 web.providers.apple-music.api */
export const API = "https://api.music.apple.com/v1";
/** @hime5 web.providers.apple-music.api.web-origin */
export const WEB_ORIGIN = "https://music.apple.com";
/** @hime5 web.providers.apple-music.api.recent-limit */
export const RECENT_LIMIT = 30;
/** @hime5 web.providers.apple-music.api.library-limit */
export const LIBRARY_LIMIT = 100;
/** @hime5 web.providers.apple-music.api.library-interval-ms */
export const LIBRARY_INTERVAL_MS = 86_400_000;
/** @hime5 web.providers.apple-music.api.field */
export const FIELD = {
  teamId: "teamId",
  keyId: "keyId",
  privateKey: "privateKey",
  userToken: "musicUserToken",
} as const;
