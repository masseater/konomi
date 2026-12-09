import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

import { fetchText } from "#/shared/providers/http.server";
import type { ProviderError } from "#/shared/providers/model/provider";
import { ProviderUnavailable } from "#/shared/providers/model/provider-unavailable";

/** @hime5 web.providers.soundcloud.client-id.web-url */
const WEB_URL = "https://soundcloud.com";
/** @hime5 web.providers.soundcloud.client-id.script */
const SCRIPT = /<script[^>]+src="(?<src>https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js)"/gu;
/** @hime5 web.providers.soundcloud.client-id */
const CLIENT_ID = /[{,]client_id:"(?<clientId>\w+)"/u;

const scriptsOf = (page: string): readonly string[] =>
  pipe(
    page,
    Str.matchAll(SCRIPT),
    Arr.fromIterable,
    Arr.map(({ groups }) => Option.fromUndefinedOr(groups)),
    Arr.getSomes,
    Arr.map(({ src }) => Option.fromUndefinedOr(src)),
    Arr.getSomes,
    Arr.reverse,
  );

const clientIdIn = (script: string): Option.Option<string> =>
  pipe(
    Option.fromNullishOr(CLIENT_ID.exec(script)),
    Option.flatMap(({ groups }) => Option.fromUndefinedOr(groups)),
    Option.flatMap(({ clientId }) => Option.fromUndefinedOr(clientId)),
  );

export const scrapeClientId: Effect.Effect<string, ProviderError> = Effect.gen(function* scrape() {
  const page = yield* fetchText({ url: WEB_URL, headers: {} });
  for (const src of scriptsOf(page)) {
    const script = yield* fetchText({ url: src, headers: {} });
    const found = clientIdIn(script);
    if (Option.isSome(found)) {
      return found.value;
    }
  }
  return yield* ProviderUnavailable.make({
    message: "soundcloud.com no longer exposes a client_id",
  });
}).pipe(Effect.withSpan("soundcloud.client-id"));
