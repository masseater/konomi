import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";

import { RootDocument } from "#/app/shell/root-document";
import { SITE_NAME } from "#/shared/config";

import appCss from "#/app/styles.css?inline";

/** @hime5 web.routes.root.route */
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE_NAME },
    ],
    styles: [{ children: appCss }],
  }),
  shellComponent: RootDocument,
});
