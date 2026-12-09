import { PROVIDER_ID } from "#/config";
import { fileImportProvider } from "#/providers/file-import.server";

import { KINDLE_IMPORTS } from "./imports.server.ts";

/** @hime5 web.providers.kindle */
export const kindle = fileImportProvider({
  id: PROVIDER_ID.kindle,
  name: "Kindle",
  imports: KINDLE_IMPORTS,
});
