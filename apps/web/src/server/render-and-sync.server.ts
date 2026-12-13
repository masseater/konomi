import { run } from "@r_masseater/masseater-utils/workers-tracing/effect";
import { Effect } from "effect";

import { syncAll } from "#/ingest-history/index.server";
import { runRequest } from "#/observability/index.server";
import { embedPendingSubjects } from "#/signal/index.server";

const renderPage = (request: Request): Promise<Response> =>
  run(
    Effect.promise(() => import("@tanstack/react-start/server-entry")).pipe(
      Effect.flatMap(({ default: pages }) =>
        Effect.promise(() => Promise.resolve(pages.fetch(request))),
      ),
    ),
  );

/** @hime5 web.server.sync-and-embed */
const syncAndEmbed = syncAll.pipe(Effect.andThen(embedPendingSubjects));

const worker: ExportedHandler = {
  fetch: renderPage,
  scheduled: (_controller, _env, context) => {
    context.waitUntil(runRequest(syncAndEmbed));
  },
};

export default worker;
