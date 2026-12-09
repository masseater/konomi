import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullAnnict } from "./pull.server.ts";

export const annict: Provider = {
  id: PROVIDER_ID.annict,
  name: "Annict",
  methods: [
    {
      id: "token",
      label: "個人用アクセストークンを貼る",
      howTo:
        "annict.com の設定のアプリケーションにある個人用アクセストークンで、読み込みだけを許可したトークンを作って貼る",
      fields: [
        { name: FIELD.token, label: "個人用アクセストークン", secret: true, optional: false },
      ],
      renews: false,
    },
  ],
  pull: pullAnnict,
  renew: Effect.succeed,
};
