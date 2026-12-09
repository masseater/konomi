import { COMMON_HTML, EntityDecoder } from "@nodable/entities";
import { Effect, Schema } from "effect";
import { XMLParser } from "fast-xml-parser";

import { fetchText } from "#/shared/providers/http.server";
import type { Headers } from "#/shared/providers/http.server";
import type { ProviderError } from "#/shared/providers/model/provider";
import { ProviderUnavailable } from "#/shared/providers/model/provider-unavailable";

/** @hime5 web.providers.feed.item */
const ITEM = "item";

/** @hime5 web.providers.feed.parser */
const parser = new XMLParser({
  ignoreAttributes: false,
  entityDecoder: new EntityDecoder({ namedEntities: COMMON_HTML }),
  parseTagValue: false,
  isArray: (name): boolean => name === ITEM,
});

export const fetchFeed = <Feed>({
  url,
  headers,
  schema,
}: Readonly<{
  url: string;
  headers: Headers;
  schema: Schema.Decoder<Feed>;
}>): Effect.Effect<Feed, ProviderError> =>
  fetchText({ url, headers }).pipe(
    Effect.flatMap((xml) =>
      Effect.try({
        try: (): unknown => parser.parse(xml),
        catch: () => ProviderUnavailable.make({ message: `${url} was not XML` }),
      }),
    ),
    Effect.flatMap((parsed) =>
      Schema.decodeUnknownEffect(schema)(parsed).pipe(
        Effect.mapError(() => ProviderUnavailable.make({ message: `${url} changed its feed` })),
      ),
    ),
  );
