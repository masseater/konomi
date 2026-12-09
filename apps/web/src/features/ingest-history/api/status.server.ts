import { Array as Arr, Effect, Equal, Number, Option, pipe } from "effect";

import { PROVIDER_IDS, SIGNAL_KINDS } from "#/shared/config";
import type { ProviderId, SignalKind } from "#/shared/config";
import type { ConnectionView, SyncStatus } from "#/shared/connection";
import { listConnectionViews } from "#/shared/connection/index.server";
import type { CredentialMethod, ImportFormat } from "#/shared/providers";
import { PROVIDERS } from "#/shared/providers/index.server";
import { countByKind } from "#/shared/signal/index.server";
import type { KindCount, SignalFilter } from "#/shared/signal/index.server";

import { redirectUriOf } from "./connect.server.ts";

const ALL_SIGNALS: SignalFilter = {
  keyword: Option.none(),
  kinds: Option.none(),
  types: Option.none(),
  providers: Option.none(),
  sinceMs: Option.none(),
  untilMs: Option.none(),
  limit: 0,
};

export type ImportView = Omit<ImportFormat, "observe">;

/** @hime5 web.ingest-history.status.provider-state */
export type ProviderState = Readonly<{
  provider: ProviderId;
  name: string;
  methods: readonly CredentialMethod[];
  imports: readonly ImportView[];
  redirectUri: string;
  connection:
    | Readonly<{ status: "unconnected" }>
    | Readonly<{ status: SyncStatus; method: string; failure: string; syncedAtMs: number }>;
  totals: readonly Readonly<{ kind: SignalKind; signals: number }>[];
}>;

const connectionOf = (found: Option.Option<ConnectionView>): ProviderState["connection"] =>
  Option.match(found, {
    onNone: (): ProviderState["connection"] => ({ status: "unconnected" }),
    onSome: ({ status, method, failure, syncedAtMs }): ProviderState["connection"] => ({
      status,
      method,
      failure,
      syncedAtMs,
    }),
  });

/** @hime5 web.ingest-history.status.none */
const NONE = 0;

const importViewOf = ({ id, label, howTo, fields }: ImportFormat): ImportView => ({
  id,
  label,
  howTo,
  fields,
});

const importViewsOf = (imports: readonly ImportFormat[] | undefined): readonly ImportView[] =>
  pipe(
    Option.fromUndefinedOr(imports),
    Option.map(Arr.map(importViewOf)),
    Option.getOrElse((): readonly ImportView[] => []),
  );

const totalsOf = (counts: readonly KindCount[], provider: ProviderId): ProviderState["totals"] =>
  pipe(
    SIGNAL_KINDS,
    Arr.map((kind) => ({
      kind,
      signals: pipe(
        counts,
        Arr.filter((row) => Equal.equals(row.provider, provider) && Equal.equals(row.kind, kind)),
        Arr.map(({ signals }) => signals),
        Number.sumAll,
      ),
    })),
    Arr.filter(({ signals }) => signals > NONE),
  );

const stateOf =
  (connections: readonly ConnectionView[], counts: readonly KindCount[]) =>
  ({ id, name, methods, imports }: (typeof PROVIDERS)[ProviderId]): ProviderState => ({
    provider: id,
    name,
    methods,
    imports: importViewsOf(imports),
    redirectUri: redirectUriOf(id),
    connection: pipe(
      connections,
      Arr.findFirst((found) => Equal.equals(found.provider, id)),
      connectionOf,
    ),
    totals: totalsOf(counts, id),
  });

/** @hime5 web.ingest-history.status.status-of */
export const statusOf = Effect.all(
  {
    connections: listConnectionViews,
    counts: countByKind(ALL_SIGNALS),
  },
  { concurrency: 1 },
).pipe(
  Effect.map(({ connections, counts }) =>
    pipe(
      PROVIDER_IDS,
      Arr.map((id) => stateOf(connections, counts)(PROVIDERS[id])),
    ),
  ),
  Effect.withSpan("ingest.status"),
);
