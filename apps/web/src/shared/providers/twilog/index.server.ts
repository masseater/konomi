import { PROVIDER_ID } from "#/shared/config";
import { grantFor } from "#/shared/providers/grant.server";
import type { Authorization, Provider } from "#/shared/providers/model/provider";

import { ORIGIN, RESOURCE } from "./api.ts";
import { pullTwilog } from "./pull.server.ts";

/** @hime5 web.providers.twilog.discovery */
const DISCOVERY = {
  issuer: ORIGIN,
  registration: `${ORIGIN}/register`,
  resource: RESOURCE,
} as const;

const AUTHORIZATION: Authorization = {
  authorizeUrl: `${ORIGIN}/authorize`,
  tokenUrl: `${ORIGIN}/token`,
  scopes: ["twilog.read", "offline_access"],
  params: {},
  discovery: DISCOVERY,
};

export const twilog: Provider = {
  id: PROVIDER_ID.twilog,
  name: "X（twilog）",
  methods: [
    {
      id: "oauth",
      label: "twilog の MCP で許可する",
      howTo:
        "twilog に X のアカウントを登録しておく。何も入れずに保存してから許可すると、いいねとブックマークを twilog の公式 MCP から読む",
      fields: [],
      renews: true,
      authorization: AUTHORIZATION,
    },
  ],
  pull: pullTwilog,
  renew: grantFor({ authorization: AUTHORIZATION, grant: { kind: "refresh" } }),
};
