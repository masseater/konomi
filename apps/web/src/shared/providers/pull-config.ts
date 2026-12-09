import type { Effect } from "effect";

import type { Credential } from "#/shared/connection";
import type { ProviderError } from "#/shared/providers/model/provider";
import type { Observing } from "#/shared/providers/observe";
import type { Observation } from "#/shared/signal";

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
