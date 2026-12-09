import { run } from "@r_masseater/masseater-utils/workers-tracing/effect";
import { createIsomorphicFn } from "@tanstack/react-start";
import { Effect } from "effect";

import { browserClient, createQueries, serverClient } from "#/shared/api";

import type { ConnectionRoutes } from "./routes.server.ts";

const loadConnectionHandle = (): Promise<(request: Request) => Promise<Response>> =>
  run(
    Effect.promise(() => import("./handle.server.ts")).pipe(
      Effect.map((module) => module.handleConnections),
    ),
  );

const client = createIsomorphicFn()
  .server(() => serverClient<ConnectionRoutes>(loadConnectionHandle))
  .client(() => browserClient<ConnectionRoutes>());

/** @hime5 web.ingest-history.queries.connection-client */
export const connectionClient = client();

/** @hime5 web.ingest-history.queries.connection-queries */
export const connectionQueries = createQueries<ConnectionRoutes>(connectionClient);
