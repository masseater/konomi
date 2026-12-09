/** @hime5 web.providers.prime-video.api.store-search */
export const STORE_SEARCH = "https://www.amazon.co.jp/s";
/** @hime5 web.providers.prime-video.api.viewing-column */
export const VIEWING_COLUMN = {
  title: "Title",
  startedAt: "Playback Start Datetime (UTC)",
  endedAt: "Playback End Datetime (UTC)",
  playbackHour: "Playback Hour",
  secondsViewed: "Seconds Viewed",
  material: "Material Type Description",
  videoType: "Video Type",
} as const;
/** @hime5 web.providers.prime-video.api.not-viewing */
export const NOT_VIEWING = ["promo", "trailer"] as const;
/** @hime5 web.providers.prime-video.api.min-watched-sec */
export const MIN_WATCHED_SEC = 60;
