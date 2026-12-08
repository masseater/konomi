import { fileImportProvider } from "#/shared/providers/file-import.server";

import { KINDLE_IMPORTS } from "./imports.server.ts";

export const kindle = fileImportProvider({ id: "kindle", name: "Kindle", imports: KINDLE_IMPORTS });
