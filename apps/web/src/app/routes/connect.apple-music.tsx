import { createFileRoute } from "@tanstack/react-router";

import { AppleMusicConnectPage } from "#/app/apple-music-connect";

/** @hime5 web.routes.connect-apple-music.route */
export const Route = createFileRoute("/connect/apple-music")({ component: AppleMusicConnectPage });
