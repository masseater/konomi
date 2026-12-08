import { Effect } from "effect";

import { bearerHeadersOf } from "#/shared/providers/oauth.server";
import type { Fetching } from "#/shared/providers/observe";
import { pullOf } from "#/shared/providers/pull-of.server";

import { pullLibrary } from "./library.server.ts";
import { pullPlaylists } from "./playlists.server.ts";

export const pullSpotify = pullOf({
  provider: "spotify",
  cursor: "backfilled",
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* spotify() {
      const fetching: Fetching = {
        headers: yield* bearerHeadersOf(credential),
        fetchedAt,
      };
      const observations = [
        ...(yield* pullLibrary({ ...fetching, pages })),
        ...(yield* pullPlaylists(fetching)),
      ];
      return observations;
    }),
});
