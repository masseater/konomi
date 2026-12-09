/** @hime5 web.providers.netflix.api.web */
export const WEB = "https://www.netflix.com";
/** @hime5 web.providers.netflix.api.field */
export const FIELD = { profile: "profile" } as const;
/** @hime5 web.providers.netflix.api.activity-column */
export const ACTIVITY_COLUMN = {
  profile: "Profile Name",
  startedAt: "Start Time",
  duration: "Duration",
  attributes: "Attributes",
  title: "Title",
  supplemental: "Supplemental Video Type",
} as const;
/** @hime5 web.providers.netflix.api.history-column */
export const HISTORY_COLUMN = { title: "Title", date: "Date" } as const;
/** @hime5 web.providers.netflix.api.min-watched-sec */
export const MIN_WATCHED_SEC = 60;
/** @hime5 web.providers.netflix.api.autoplayed */
export const AUTOPLAYED = "Autoplayed: user action: None";
