import { PROVIDER_ID } from "#/config";
import { fileImportProvider } from "#/providers/file-import.server";

import { PRIME_VIDEO_IMPORTS } from "./imports.server.ts";

/** @hime5 web.providers.prime-video */
export const primeVideo = fileImportProvider({
  id: PROVIDER_ID.primeVideo,
  name: "Prime Video",
  imports: PRIME_VIDEO_IMPORTS,
});
