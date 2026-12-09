import { beaconScripts } from "@r_masseater/masseater-utils/ui/web-analytics";
import { createRootRoute } from "@tanstack/react-router";

import { RootDocument } from "#/app/shell/root-document";

import appCss from "#/app/styles.css?url";

/** @hime5 lp.routes.root.route */
export const Route = createRootRoute({
  head: () => ({
    meta: [
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "konomi" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
    scripts: beaconScripts(import.meta.env["VITE_CF_BEACON_TOKEN"]),
  }),
  shellComponent: RootDocument,
});
