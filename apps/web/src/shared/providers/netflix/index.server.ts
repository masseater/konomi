import { PROVIDER_ID } from "#/shared/config";
import { fileImportProvider } from "#/shared/providers/file-import.server";

import { NETFLIX_IMPORTS } from "./imports.server.ts";

/** @hime5 web.providers.netflix */
export const netflix = fileImportProvider({
  id: PROVIDER_ID.netflix,
  name: "Netflix",
  imports: NETFLIX_IMPORTS,
});
