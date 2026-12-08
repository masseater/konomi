import type { SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { TwitchFollowed } from "./schemas.ts";

export const channelOf = (followed: TwitchFollowed): SubjectInput => ({
  provider: "twitch",
  externalId: followed.broadcaster_id,
  type: "channel",
  title: followed.broadcaster_name,
  url: `${WEB}/${followed.broadcaster_login}`,
  credits: [],
  tags: [],
});
