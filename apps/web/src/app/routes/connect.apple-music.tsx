import { createFileRoute } from "@tanstack/react-router";

import { AppleMusicConnectPage } from "#/app/apple-music-connect";

export const Route = createFileRoute("/connect/apple-music")({ component: AppleMusicConnectPage });
