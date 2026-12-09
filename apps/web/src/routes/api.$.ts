import { routeHandlers } from "@r_masseater/masseater-utils/workers-tracing/elysia";
import { createFileRoute } from "@tanstack/react-router";

import { api } from "#/server/index.server";

/** @hime5 web.routes.api.route */
export const Route = createFileRoute("/api/$")({
  server: { handlers: routeHandlers(api.handle) },
});
