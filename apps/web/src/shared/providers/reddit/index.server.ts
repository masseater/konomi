import { PROVIDER_ID } from "#/shared/config";
import { grantFor } from "#/shared/providers/grant.server";
import type { Authorization, Provider } from "#/shared/providers/model/provider";
import { CLIENT_FIELDS } from "#/shared/providers/oauth.server";

import { WEB } from "./api.ts";
import { pullReddit } from "./pull.server.ts";

const AUTHORIZATION: Authorization = {
  authorizeUrl: `${WEB}/api/v1/authorize`,
  tokenUrl: `${WEB}/api/v1/access_token`,
  scopes: ["identity", "history"],
  params: { duration: "permanent" },
};

export const reddit: Provider = {
  id: PROVIDER_ID.reddit,
  name: "Reddit",
  methods: [
    {
      id: "oauth",
      label: "自分の Reddit アプリで許可する",
      howTo:
        "reddit.com/prefs/apps で種類が web app のアプリを作り、Client ID と Client Secret を保存してから許可する",
      fields: CLIENT_FIELDS,
      renews: true,
      authorization: AUTHORIZATION,
    },
  ],
  pull: pullReddit,
  renew: grantFor({ authorization: AUTHORIZATION, grant: { kind: "refresh" } }),
};
