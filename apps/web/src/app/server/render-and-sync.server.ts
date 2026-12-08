import { run } from "@r_masseater/masseater-utils/workers-tracing/effect";
import { Effect } from "effect";

import { syncAll } from "#/features/ingest-history/index.server";
import { runRequest } from "#/shared/observability/index.server";
import { embedPendingSubjects } from "#/shared/signal/index.server";

const renderPage = (request: Request): Promise<Response> =>
  run(
    Effect.promise(() => import("@tanstack/react-start/server-entry")).pipe(
      Effect.flatMap(({ default: pages }) =>
        Effect.promise(() => Promise.resolve(pages.fetch(request))),
      ),
    ),
  );

const worker: ExportedHandler = {
  fetch: renderPage,
  scheduled: (_controller, _env, context) => {
    context.waitUntil(runRequest(Effect.andThen(syncAll, embedPendingSubjects)));
  },
};

export default worker;
