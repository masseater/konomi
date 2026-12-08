import { Option, pipe } from "effect";

import type { ProviderId } from "#/shared/config";
import { methodOf } from "#/shared/providers/model/provider";
import type { Provider } from "#/shared/providers/model/provider";

import { HOBBY_PROVIDERS } from "./hobby.server.ts";
import { MUSIC_PROVIDERS } from "./music.server.ts";
import { READING_PROVIDERS } from "./reading.server.ts";
import { SOCIAL_PROVIDERS } from "./social.server.ts";
import { VIDEO_PROVIDERS } from "./video.server.ts";
import { WEB_PROVIDERS } from "./web.server.ts";

export const PROVIDERS: Readonly<Record<ProviderId, Provider>> = {
  ...HOBBY_PROVIDERS,
  ...MUSIC_PROVIDERS,
  ...READING_PROVIDERS,
  ...SOCIAL_PROVIDERS,
  ...VIDEO_PROVIDERS,
  ...WEB_PROVIDERS,
};

export const knowsMethod =
  (method: string) =>
  (provider: ProviderId): boolean =>
    Option.isSome(pipe(PROVIDERS[provider], methodOf(method)));

export { appleDeveloperToken, saveAppleUserToken } from "./apple-music/connect.server.ts";
export { connectionOf } from "./connection-of.server.ts";
export { grantFor, startFor } from "./grant.server.ts";
export { stateMatches } from "./oauth.server.ts";
export type { Authorizing } from "./oauth.server.ts";
