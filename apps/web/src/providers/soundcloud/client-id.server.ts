import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";
import { parse } from "node-html-parser";

import { fetchText } from "#/providers/http.server";
import type { ProviderError } from "#/providers/provider";
import { ProviderUnavailable } from "#/providers/provider-unavailable";

/** @hime5 web.providers.soundcloud.client-id.web-url */
const WEB_URL = "https://soundcloud.com";
/** @hime5 web.providers.soundcloud.client-id.asset-origin */
const ASSET_ORIGIN = "https://a-v2.sndcdn.com";
/** @hime5 web.providers.soundcloud.client-id.asset-prefix */
const ASSET_PREFIX = "/assets/";
/** @hime5 web.providers.soundcloud.client-id.js-extension */
const JS_EXTENSION = ".js";
/** @hime5 web.providers.soundcloud.client-id.script-selector */
const SCRIPT_SELECTOR = "script[src]";
/** @hime5 web.providers.soundcloud.client-id.src-attr */
const SRC_ATTR = "src";
/** @hime5 web.providers.soundcloud.client-id.marker */
const CLIENT_ID_MARKER = 'client_id:"';
/** @hime5 web.providers.soundcloud.client-id.quote */
const QUOTE = '"';
/** @hime5 web.providers.soundcloud.client-id.start */
const START = 0;
/** @hime5 web.providers.soundcloud.client-id.step */
const STEP = 1;

const isAssetScriptUrl = (src: string): boolean => {
  if (!URL.canParse(src)) {
    return false;
  }
  const url = new URL(src);
  return (
    url.origin === ASSET_ORIGIN &&
    Str.startsWith(ASSET_PREFIX)(url.pathname) &&
    Str.endsWith(JS_EXTENSION)(url.pathname)
  );
};

/** @hime5 web.providers.soundcloud.client-id.word-chars */
const WORD_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_";

const isWord = (text: string): boolean =>
  Str.isNonEmpty(text) &&
  pipe(
    Str.split(text, ""),
    Arr.every((char) => Str.includes(char)(WORD_CHARS)),
  );

const scriptsOf = (page: string): readonly string[] =>
  pipe(
    parse(page).querySelectorAll(SCRIPT_SELECTOR),
    Arr.map((element) => Option.fromUndefinedOr(element.getAttribute(SRC_ATTR))),
    Arr.getSomes,
    Arr.filter(isAssetScriptUrl),
    Arr.reverse,
  );

const indexOfFrom = (text: string, needle: string, from: number): Option.Option<number> =>
  Option.map(Str.indexOf(needle)(Str.slice(from)(text)), (offset) => from + offset);

const candidateAt = (script: string, found: number): Option.Option<string> => {
  const valueStart = found + CLIENT_ID_MARKER.length;
  const previous = Str.slice(found - STEP, found)(script);
  if (found <= START || (previous !== "{" && previous !== ",")) {
    return Option.none();
  }
  return pipe(
    indexOfFrom(script, QUOTE, valueStart),
    Option.filter((valueEnd) => valueEnd > valueStart),
    Option.map((valueEnd) => Str.slice(valueStart, valueEnd)(script)),
    Option.filter(isWord),
  );
};

const clientIdIn = (script: string): Option.Option<string> => {
  let cursor = START;
  while (cursor < script.length) {
    const found = indexOfFrom(script, CLIENT_ID_MARKER, cursor);
    if (Option.isNone(found)) {
      return Option.none();
    }
    const candidate = candidateAt(script, found.value);
    if (Option.isSome(candidate)) {
      return candidate;
    }
    cursor = found.value + CLIENT_ID_MARKER.length;
  }
  return Option.none();
};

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
