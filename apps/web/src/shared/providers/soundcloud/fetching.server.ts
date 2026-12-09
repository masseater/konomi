import { Option, pipe } from "effect";
import type { Schema, Effect } from "effect";

import type { Credential } from "#/shared/connection";
import { requiredAs } from "#/shared/providers/credential-field";
import { fetchJson } from "#/shared/providers/http.server";
import { listingOf, sourceOf } from "#/shared/providers/listing.server";
import type { Listing } from "#/shared/providers/listing.server";
import type { ProviderError } from "#/shared/providers/model/provider";
import type { Observer } from "#/shared/providers/observe";
import { urlWith } from "#/shared/providers/url-with";

import { API, FIELD, LIMIT } from "./api.ts";

/** @hime5 web.providers.soundcloud.fetching.session */
export type Session = Readonly<{
  headers: Readonly<Record<string, string>>;
  clientId: string;
  fetchedAt: number;
}>;

export const sessionOf = ({
  credential,
  fetchedAt,
}: Readonly<{ credential: Credential; fetchedAt: number }>): Effect.Effect<
  Session,
  ProviderError
> =>
  requiredAs(
    credential,
    { token: FIELD.token, clientId: FIELD.clientId },
    ({ token, clientId }) => ({
      headers: { Authorization: `OAuth ${token}`, Origin: "https://soundcloud.com" },
      clientId,
      fetchedAt,
    }),
  );

export const firstUrlOf = (path: string): string =>
  `${API}${path}?limit=${LIMIT}&linked_partitioning=1`;

const withClientId =
  (clientId: string) =>
  (url: string): string =>
    urlWith(url, { client_id: clientId });

export const fetchFrom = <Body extends Schema.Top>({
  session: { headers, clientId },
  schema,
}: Readonly<{ session: Session; schema: Body }>): ((
  url: string,
) => Effect.Effect<Body["Type"], ProviderError, Body["DecodingServices"]>) => {
  const sign = withClientId(clientId);
  return (url) => fetchJson({ url: sign(url), headers, schema });
};

export type Collected<Entry> = Readonly<{
  collection: readonly Entry[];
  next_href?: string | null | undefined;
}>;

export const collectionListing =
  (clientId: string) =>
  <Entry>({
    path,
    schema,
  }: Readonly<{
    path: string;
    schema: Schema.Decoder<Collected<Entry>>;
  }>): ((observe: Observer<Entry>) => Listing) => {
    const sign = withClientId(clientId);
    const first = sign(firstUrlOf(path));
    return listingOf({
      label: path,
      source: sourceOf({
        first,
        schema,
        items: ({ collection }) => collection,
        next: {
          follow: ({ next_href: next }) => pipe(Option.fromNullishOr(next), Option.map(sign)),
        },
      }),
    });
  };
