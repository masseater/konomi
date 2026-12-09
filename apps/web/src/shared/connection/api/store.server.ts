import { eq } from "drizzle-orm";
import { Array as Arr, Clock, Effect, Match, Schema, Struct } from "effect";

import type { ProviderId } from "#/shared/config";
import type { Connection, ConnectionView } from "#/shared/connection/model/connection";
import { connection } from "#/shared/connection/model/connection.table";
import { CredentialSchema } from "#/shared/connection/model/credential";
import type { Credential } from "#/shared/connection/model/credential";
import type { SyncStatus } from "#/shared/connection/model/sync-status";
import { openSecret, sealSecret } from "#/shared/crypto/index.server";
import { db } from "#/shared/db/index.server";

/** @hime5 web.connection.store.no-failure */
const NO_FAILURE = "";
/** @hime5 web.connection.store.credential-json */
const CredentialJson = Schema.fromJsonString(CredentialSchema);
const encodeCredential = Schema.encodeEffect(CredentialJson);
const decodeCredential = Schema.decodeEffect(CredentialJson);

/** @hime5 web.connection.store.sync-outcome */
export type SyncOutcome =
  | Readonly<{ status: "synced"; atMs: number; cursor: string }>
  | Readonly<{ status: Exclude<SyncStatus, "synced" | "waiting">; failure: string }>;

const sealCredential = (credential: Credential): Effect.Effect<string> =>
  encodeCredential(credential).pipe(Effect.orDie, Effect.flatMap(sealSecret));

/** @hime5 web.connection.store.target */
export type Target = Readonly<{ provider: ProviderId; credential: Credential }>;

/** @hime5 web.connection.store.sealed */
type Sealed = Target & Readonly<{ sealedCredential: string; updatedAtMs: number }>;

const sealedWriterOf =
  (span: string, write: (sealed: Sealed) => Promise<unknown>) =>
  ({ provider, credential }: Target): Effect.Effect<void> =>
    Effect.all(
      {
        sealedCredential: sealCredential(credential),
        updatedAtMs: Clock.currentTimeMillis,
      },
      { concurrency: 1 },
    ).pipe(
      Effect.flatMap((sealed) => Effect.promise(() => write({ provider, credential, ...sealed }))),
      Effect.asVoid,
      Effect.withSpan(span, { attributes: { provider } }),
    );

export const saveCredential = sealedWriterOf(
  "connection.save",
  ({ provider, credential, sealedCredential, updatedAtMs }) =>
    db
      .insert(connection)
      .values({ provider, method: credential.method, sealedCredential, updatedAtMs })
      .onConflictDoUpdate({
        target: connection.provider,
        set: {
          method: credential.method,
          sealedCredential,
          status: "waiting",
          failure: NO_FAILURE,
          updatedAtMs,
        },
      }),
);

export const replaceCredential = sealedWriterOf(
  "connection.replace-credential",
  ({ provider, sealedCredential }) =>
    db.update(connection).set({ sealedCredential }).where(eq(connection.provider, provider)),
);

export const forgetConnection = (provider: ProviderId): Effect.Effect<void> =>
  Effect.promise(() => db.delete(connection).where(eq(connection.provider, provider))).pipe(
    Effect.asVoid,
    Effect.withSpan("connection.forget", { attributes: { provider } }),
  );

export const listConnections: Effect.Effect<readonly Connection[]> = Effect.promise(() =>
  db.select().from(connection),
).pipe(Effect.withSpan("connection.list"));

const viewOf = (row: Connection): ConnectionView =>
  Struct.omit(row, ["sealedCredential", "cursor"]);

export const listConnectionViews: Effect.Effect<readonly ConnectionView[]> = listConnections.pipe(
  Effect.map(Arr.map(viewOf)),
);

export const openCredential = ({ sealedCredential }: Connection): Effect.Effect<Credential> =>
  openSecret(sealedCredential).pipe(Effect.flatMap(decodeCredential), Effect.orDie);

const changesOf = (outcome: SyncOutcome): Partial<Connection> =>
  Match.value(outcome).pipe(
    Match.when({ status: "synced" }, ({ status, atMs, cursor }) => ({
      status,
      cursor,
      failure: NO_FAILURE,
      syncedAtMs: atMs,
    })),
    Match.orElse(({ status, failure }) => ({ status, failure })),
  );

export const recordOutcome = ({
  provider,
  outcome,
}: Readonly<{ provider: ProviderId; outcome: SyncOutcome }>): Effect.Effect<void> =>
  Effect.promise(() =>
    db.update(connection).set(changesOf(outcome)).where(eq(connection.provider, provider)),
  ).pipe(Effect.asVoid);
