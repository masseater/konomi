import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "#/landing";

/** @hime5 lp.routes.index.route */
export const Route = createFileRoute("/")({ component: LandingPage });
