import { Schema } from "effect";

import { VIEWING_COLUMN } from "./api.ts";

/** @hime5 web.providers.prime-video.schemas.session-viewing */
const SessionViewing = Schema.Struct({
  [VIEWING_COLUMN.title]: Schema.String,
  [VIEWING_COLUMN.startedAt]: Schema.String,
  [VIEWING_COLUMN.endedAt]: Schema.optional(Schema.String),
  [VIEWING_COLUMN.secondsViewed]: Schema.optional(Schema.String),
  [VIEWING_COLUMN.material]: Schema.optional(Schema.String),
});

/** @hime5 web.providers.prime-video.schemas.hourly-viewing */
const HourlyViewing = Schema.Struct({
  [VIEWING_COLUMN.title]: Schema.String,
  [VIEWING_COLUMN.playbackHour]: Schema.String,
  [VIEWING_COLUMN.videoType]: Schema.optional(Schema.String),
});

/** @hime5 web.providers.prime-video.schemas.viewing */
export const Viewing = Schema.Union([SessionViewing, HourlyViewing]);

export type SessionViewingRow = typeof SessionViewing.Type;
export type HourlyViewingRow = typeof HourlyViewing.Type;
export type ViewingRow = typeof Viewing.Type;
