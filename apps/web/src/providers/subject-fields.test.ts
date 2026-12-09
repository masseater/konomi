import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { durationOf, publishedOf } from "./subject-fields.ts";

/** @hime5 web.providers.subject-fields-test.track-ms */
const TRACK_MS = 215_400;
/** @hime5 web.providers.subject-fields-test.track-seconds */
const TRACK_SECONDS = 215;
/** @hime5 web.providers.subject-fields-test.released */
const RELEASED = "2024-05-01";
/** @hime5 web.providers.subject-fields-test.released-ms */
const RELEASED_MS = Date.parse(RELEASED);

describe("subject fields", () => {
  it("rounds milliseconds to seconds and leaves the field out when unknown", () => {
    expect(durationOf(Option.some(TRACK_MS), "millis")).toStrictEqual({
      durationSec: TRACK_SECONDS,
    });
    expect(durationOf(Option.none(), "seconds")).toStrictEqual({});
  });

  it("keeps only dates that parse", () => {
    expect(publishedOf(Option.some(RELEASED))).toStrictEqual({ publishedAtMs: RELEASED_MS });
    expect(publishedOf(Option.some("unknown"))).toStrictEqual({});
  });
});
