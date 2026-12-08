import { fileImportProvider } from "#/shared/providers/file-import.server";

import { NETFLIX_IMPORTS } from "./imports.server.ts";

export const netflix = fileImportProvider({
  id: "netflix",
  name: "Netflix",
  imports: NETFLIX_IMPORTS,
});
