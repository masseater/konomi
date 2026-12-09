import { Clock, Effect, Match, Option, pipe } from "effect";

import { SYNC_STATUS } from "#/shared/connection";
import type { Connection, Credential } from "#/shared/connection";
import {
  listConnections,
  openCredential,
  recordOutcome,
  replaceCredential,
} from "#/shared/connection/index.server";
import type { SyncOutcome } from "#/shared/connection/index.server";
import { methodOf } from "#/shared/providers";
import type { Provider, ProviderError, Pulled } from "#/shared/providers";
import { PROVIDERS } from "#/shared/providers/index.server";
import { recordObservations } from "#/shared/signal/index.server";

const renews = (provider: Provider, credential: Credential): boolean =>
  pipe(
    provider,
    methodOf(credential.method),
    Option.exists(({ renews: renewable }) => renewable),
  );

const renewAndPull = ({
  provider,
  credential,
  cursor,
}: Readonly<{ provider: Provider; credential: Credential; cursor: string }>): Effect.Effect<
  Pulled,
  ProviderError
> =>
  provider.renew(credential).pipe(
    Effect.tap((renewed) => replaceCredential({ provider: provider.id, credential: renewed })),
    Effect.tap(() => Effect.logInfo("credential renewed")),
    Effect.flatMap((renewed) => provider.pull({ credential: renewed, cursor })),
  );

const pullFor = (connection: Connection): Effect.Effect<Pulled, ProviderError> =>
  Effect.gen(function* pull() {
    const provider = PROVIDERS[connection.provider];
    const credential = yield* openCredential(connection);
    const { cursor } = connection;
    return yield* provider.pull({ credential, cursor }).pipe(
      Effect.catchTag("CredentialRejected", (rejected) =>
        Match.value(renews(provider, credential)).pipe(
          Match.when(true, () => renewAndPull({ provider, credential, cursor })),
          Match.orElse(() => Effect.fail(rejected)),
        ),
      ),
    );
  });

const failed =
  (status: typeof SYNC_STATUS.rejected | typeof SYNC_STATUS.failed) =>
  ({ message }: Readonly<{ message: string }>): Effect.Effect<SyncOutcome> =>
    Effect.succeed({ status, failure: message });

const syncConnection = (connection: Connection): Effect.Effect<void> =>
  Effect.gen(function* sync() {
    const pulled = yield* pullFor(connection);
    yield* recordObservations(pulled.observations);
    yield* Option.match(Option.fromUndefinedOr(pulled.credential), {
      onNone: () => Effect.void,
      onSome: (credential) => replaceCredential({ provider: connection.provider, credential }),
    });
    yield* Effect.logInfo("provider synced").pipe(
      Effect.annotateLogs({ observations: pulled.observations.length }),
    );
    const outcome: SyncOutcome = {
      status: SYNC_STATUS.synced,
      atMs: yield* Clock.currentTimeMillis,
      cursor: pulled.cursor,
    };
    return outcome;
  }).pipe(
    Effect.tapError((cause) => Effect.logWarning("provider sync failed", cause)),
    Effect.catchTags({
      CredentialRejected: failed(SYNC_STATUS.rejected),
      ProviderUnavailable: failed(SYNC_STATUS.failed),
    }),
    Effect.flatMap((outcome) => recordOutcome({ provider: connection.provider, outcome })),
    Effect.annotateLogs({ provider: connection.provider }),
    Effect.withSpan("ingest.sync", { attributes: { provider: connection.provider } }),
  );

export const syncAll: Effect.Effect<void> = listConnections.pipe(
  Effect.flatMap((connections) =>
    Effect.forEach(connections, syncConnection, { concurrency: 1, discard: true }),
  ),
  Effect.withSpan("ingest.run"),
);
