import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullRaindrop } from "./pull.server.ts";

export const raindrop: Provider = {
  id: PROVIDER_ID.raindrop,
  name: "Raindrop.io",
  methods: [
    {
      id: "token",
      label: "テストトークンを貼る",
      howTo:
        "app.raindrop.io/settings/integrations でアプリを作り、そのアプリの「テストトークンを作る」で出たトークンを貼る",
      fields: [{ name: FIELD.token, label: "テストトークン", secret: true, optional: false }],
      renews: false,
    },
  ],
  pull: pullRaindrop,
  renew: Effect.succeed,
};
