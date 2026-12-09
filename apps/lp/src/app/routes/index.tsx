import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "#/features/landing";

/** @hime5 lp.routes.index.route */
export const Route = createFileRoute("/")({ component: LandingPage });
