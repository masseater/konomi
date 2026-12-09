import { Array as Arr, Clock, Effect, Option, Schema, String as Str, pipe } from "effect";

import { digestHex } from "#/shared/crypto/index.server";
import { fetchJson } from "#/shared/providers/http.server";
import type { ProviderError } from "#/shared/providers/model/provider";

import { historyVideosOf } from "./history-videos.ts";
import type { VideoParts } from "./subjects.ts";

/** @hime5 web.providers.youtube.history.origin */
const ORIGIN = "https://www.youtube.com";
/** @hime5 web.providers.youtube.history.browse-url */
const BROWSE_URL = `${ORIGIN}/youtubei/v1/browse?prettyPrint=false`;
/** @hime5 web.providers.youtube.history.client-name */
const CLIENT_NAME = "WEB";
/** @hime5 web.providers.youtube.history.client-id */
const CLIENT_ID = "1";
/** @hime5 web.providers.youtube.history.client-version */
const CLIENT_VERSION = "2.20260708.00.00";
/** @hime5 web.providers.youtube.history.ms-per-second */
const MS_PER_SECOND = 1000;
/** @hime5 web.providers.youtube.history.cookie-separator */
const COOKIE_SEPARATOR = ";";
/** @hime5 web.providers.youtube.history.pair-separator */
const PAIR_SEPARATOR = "=";
/** @hime5 web.providers.youtube.history.sid-cookies */
const SID_COOKIES = [
  ["SAPISIDHASH", "SAPISID"],
  ["SAPISID1PHASH", "__Secure-1PAPISID"],
  ["SAPISID3PHASH", "__Secure-3PAPISID"],
] as const;

/** @hime5 web.providers.youtube.history.browse-request */
const BrowseRequest = Schema.Struct({
  context: Schema.Struct({
    client: Schema.Struct({
      clientName: Schema.String,
      clientVersion: Schema.String,
      hl: Schema.String,
      gl: Schema.String,
    }),
  }),
  browseId: Schema.String,
});

const cookieOf =
  (cookie: string) =>
  (name: string): Option.Option<string> =>
    pipe(
      Str.split(cookie, COOKIE_SEPARATOR),
      Arr.map(Str.trim),
      Arr.findFirst(Str.startsWith(`${name}${PAIR_SEPARATOR}`)),
      Option.map(Str.slice(name.length + PAIR_SEPARATOR.length)),
    );

const authorizationOf = (cookie: string): Effect.Effect<string, ProviderError> =>
  Effect.gen(function* authorization() {
    const seconds = Math.round((yield* Clock.currentTimeMillis) / MS_PER_SECOND);
    const valueOf = cookieOf(cookie);
    const present = pipe(
      SID_COOKIES,
      Arr.map(([scheme, name]) =>
        pipe(
          valueOf(name),
          Option.map((sid) => ({ scheme, sid })),
        ),
      ),
      Arr.getSomes,
    );
    const parts = yield* Effect.forEach(
      present,
      ({ scheme, sid }) =>
        digestHex({ algorithm: "SHA-1", text: `${seconds} ${sid} ${ORIGIN}` }).pipe(
          Effect.map((hash) => `${scheme} ${seconds}_${hash}`),
        ),
      { concurrency: 1 },
    );
    return Arr.join(parts, " ");
  });

export const pullHistory = (cookie: string): Effect.Effect<readonly VideoParts[], ProviderError> =>
  Effect.gen(function* history() {
    const authorization = yield* authorizationOf(cookie);
    const page = yield* fetchJson({
      url: BROWSE_URL,
      headers: {
        Cookie: cookie,
        Authorization: authorization,
        Origin: ORIGIN,
        "X-Origin": ORIGIN,
        "X-Goog-AuthUser": "0",
        "X-Youtube-Client-Name": CLIENT_ID,
        "X-Youtube-Client-Version": CLIENT_VERSION,
      },
      schema: Schema.Unknown,
      post: {
        payload: BrowseRequest,
        value: {
          context: {
            client: { clientName: CLIENT_NAME, clientVersion: CLIENT_VERSION, hl: "ja", gl: "JP" },
          },
          browseId: "FEhistory",
        },
      },
    });
    return historyVideosOf(page);
  }).pipe(Effect.withSpan("youtube.history"));
