import type { Effect } from "effect";

import type { Credential } from "#/connection";
import type { Observing } from "#/providers/observe";
import type { ProviderError } from "#/providers/provider";
import type { Observation } from "#/signal";

export type StatefulPull<State> = Readonly<{
  state: Readonly<{
    read: (cursor: string) => State;
    write: (next: State) => Effect.Effect<string>;
  }>;
  pull: (
    input: Readonly<{ credential: Credential; state: State; fetchedAt: number }>,
  ) => Effect.Effect<
    Readonly<{ observations: readonly Observation[]; state: State }>,
    ProviderError
  >;
}>;

/** @hime5 web.providers.pull-config.observed-pull */
export type ObservedPull = Readonly<{
  cursor: "backfilled" | "kept";
  backfill?: number | undefined;
  observe: (
    pull: Readonly<{ credential: Credential; pages: number; fetchedAt: number }>,
  ) => Observing;
}>;
