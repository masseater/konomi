import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import type { SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { TwitchFollowed } from "./schemas.ts";

export const channelOf = (followed: TwitchFollowed): SubjectInput => ({
  provider: PROVIDER_ID.twitch,
  externalId: followed.broadcaster_id,
  type: SUBJECT_TYPE.channel,
  title: followed.broadcaster_name,
  url: `${WEB}/${followed.broadcaster_login}`,
  credits: [],
  tags: [],
});
