import { Effect } from "effect";

import type { Credential } from "#/shared/connection";
import { cursorStateOf, scheduleOf } from "#/shared/providers/cursor-state";
import type { ProviderError } from "#/shared/providers/model/provider";
import { pullOf } from "#/shared/providers/pull-of.server";

import { LIBRARY_INTERVAL_MS } from "./api.ts";
import { headersOf, storefrontOf } from "./fetching.server.ts";
import { pullLibrary, pullRecent } from "./listening.server.ts";
import type { Listening } from "./listening.server.ts";
import { Cursor } from "./schemas.ts";

const listeningOf = ({
  credential,
  storefront,
  fetchedAt,
}: Readonly<{
  credential: Credential;
  storefront: string | undefined;
  fetchedAt: number;
}>): Effect.Effect<Listening, ProviderError> =>
  Effect.gen(function* listening() {
    const headers = yield* headersOf(credential);
    return { headers, storefront: yield* storefrontOf(headers)(storefront), fetchedAt };
  });

/** @hime5 web.providers.apple-music.pull.cursor-state */
const cursorState = cursorStateOf(Cursor)({});

export const pullAppleMusic = pullOf({
  provider: "apple-music",
  state: cursorState,
  pull: ({ credential, state, fetchedAt }) =>
    Effect.gen(function* appleMusic() {
      const listening = yield* listeningOf({ credential, storefront: state.storefront, fetchedAt });
      const schedule = scheduleOf({
        at: state.libraryAtMs,
        now: fetchedAt,
        every: LIBRARY_INTERVAL_MS,
      });
      const recent = yield* pullRecent(listening)(state.recent ?? []);
      const library = yield* schedule.whenDue(pullLibrary(listening));
      return {
        observations: [...recent.observations, ...library],
        state: {
          storefront: listening.storefront,
          recent: recent.recent,
          libraryAtMs: schedule.stamp,
        },
      };
    }),
});
