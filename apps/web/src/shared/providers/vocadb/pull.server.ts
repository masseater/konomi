import { Array as Arr, Effect, Option, pipe } from "effect";

import { requireField } from "#/shared/providers/credential-field";
import { fetchJson } from "#/shared/providers/http.server";
import { CredentialRejected } from "#/shared/providers/model/credential-rejected";
import type { ProviderError } from "#/shared/providers/model/provider";
import { collectPages } from "#/shared/providers/paging.server";
import { pullOf } from "#/shared/providers/pull-of.server";

import { API, FIELD, LIMIT } from "./api.ts";
import { RatedSongs, Users } from "./schemas.ts";
import { ratedObservationsOf } from "./subjects.ts";

/** @hime5 web.providers.vocadb.pull.first */
const FIRST = 0;
/** @hime5 web.providers.vocadb.pull.headers */
const HEADERS = { Accept: "application/json" } as const;

const userIdOf = (name: string): Effect.Effect<number, ProviderError> =>
  fetchJson({
    url: `${API}/users?query=${encodeURIComponent(name)}&nameMatchMode=Exact&maxResults=1`,
    headers: HEADERS,
    schema: Users,
  }).pipe(
    Effect.flatMap(({ items }) =>
      pipe(
        Arr.head(items),
        Option.map(({ id }) => id),
        Effect.fromOption,
        Effect.mapError(() => CredentialRejected.make({ message: `VocaDB に ${name} がいない` })),
      ),
    ),
  );

const ratedUrl = (userId: number, start: string): string =>
  `${API}/users/${userId}/ratedSongs?fields=Artists&sort=RatingDate&maxResults=${LIMIT}&start=${start}`;

export const pullVocaDb = pullOf({
  provider: "vocadb",
  cursor: "backfilled",
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* vocadb() {
      const userId = yield* requireField(credential, FIELD.user).pipe(Effect.flatMap(userIdOf));
      const rated = yield* collectPages({
        first: String(FIRST),
        pages,
        fetchPage: (start) =>
          fetchJson({ url: ratedUrl(userId, start), headers: HEADERS, schema: RatedSongs }).pipe(
            Effect.map(({ items }) => ({
              items,
              next: pipe(
                Option.liftPredicate(items.length, (count: number) => count >= LIMIT),
                Option.map(() => String(Number(start) + LIMIT)),
              ),
            })),
          ),
      });
      return ratedObservationsOf(fetchedAt)(rated);
    }),
});
