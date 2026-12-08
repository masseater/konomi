import { Array as Arr, Effect } from "effect";

import type { ProviderId } from "#/shared/config";
import type { Connection } from "#/shared/connection";
import { listConnections } from "#/shared/connection/index.server";

import { CredentialRejected } from "./model/credential-rejected.ts";

export const connectionOf = (provider: ProviderId): Effect.Effect<Connection, CredentialRejected> =>
  listConnections.pipe(
    Effect.map(Arr.findFirst((found) => found.provider === provider)),
    Effect.flatMap(Effect.fromOption),
    Effect.mapError(() =>
      CredentialRejected.make({ message: "先に Client ID と Client Secret を保存する" }),
    ),
  );
