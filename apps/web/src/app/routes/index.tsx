import { createFileRoute } from "@tanstack/react-router";

import { HomePage } from "#/app/home";

/** @hime5 web.routes.index.route */
export const Route = createFileRoute("/")({ component: HomePage });
