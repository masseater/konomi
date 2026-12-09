import { PROVIDER_ID } from "#/shared/config";
import { grantFor } from "#/shared/providers/grant.server";
import type { Authorization, Provider } from "#/shared/providers/model/provider";
import { CLIENT_FIELDS } from "#/shared/providers/oauth.server";

import { pullTwitch } from "./pull.server.ts";

const AUTHORIZATION: Authorization = {
  authorizeUrl: "https://id.twitch.tv/oauth2/authorize",
  tokenUrl: "https://id.twitch.tv/oauth2/token",
  scopes: ["user:read:follows"],
  params: {},
  clientAuthentication: "body",
};

export const twitch: Provider = {
  id: PROVIDER_ID.twitch,
  name: "Twitch",
  methods: [
    {
      id: "oauth",
      label: "自分の Twitch アプリで許可する",
      howTo:
        "dev.twitch.tv/console で種類が Confidential のアプリを作り、Client ID と Client Secret を保存してから許可する",
      fields: CLIENT_FIELDS,
      renews: true,
      authorization: AUTHORIZATION,
    },
  ],
  pull: pullTwitch,
  renew: grantFor({ authorization: AUTHORIZATION, grant: { kind: "refresh" } }),
};
