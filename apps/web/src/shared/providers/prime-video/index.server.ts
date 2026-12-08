import { fileImportProvider } from "#/shared/providers/file-import.server";

import { PRIME_VIDEO_IMPORTS } from "./imports.server.ts";

export const primeVideo = fileImportProvider({
  id: "prime-video",
  name: "Prime Video",
  imports: PRIME_VIDEO_IMPORTS,
});
