import { PROVIDER_ID } from "#/shared/config";
import { grantFor } from "#/shared/providers/grant.server";
import type { Authorization, Provider } from "#/shared/providers/model/provider";
import { CLIENT_FIELDS } from "#/shared/providers/oauth.server";

import { pullPinterest } from "./pull.server.ts";

const AUTHORIZATION: Authorization = {
  authorizeUrl: "https://www.pinterest.com/oauth/",
  tokenUrl: "https://api.pinterest.com/v5/oauth/token",
  scopes: ["user_accounts:read", "boards:read", "pins:read"],
  params: {},
};

export const pinterest: Provider = {
  id: PROVIDER_ID.pinterest,
  name: "Pinterest",
  methods: [
    {
      id: "oauth",
      label: "自分の Pinterest アプリで許可する",
      howTo:
        "developers.pinterest.com/apps でアプリを作り、App ID を Client ID に、App secret key を Client Secret に保存してから許可する",
      fields: CLIENT_FIELDS,
      renews: true,
      authorization: AUTHORIZATION,
    },
  ],
  pull: pullPinterest,
  renew: grantFor({ authorization: AUTHORIZATION, grant: { kind: "refresh" } }),
};
