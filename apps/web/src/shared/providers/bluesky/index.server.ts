import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullBluesky } from "./pull.server.ts";

export const bluesky: Provider = {
  id: PROVIDER_ID.bluesky,
  name: "Bluesky",
  methods: [
    {
      id: "appPassword",
      label: "ハンドルとアプリパスワードを貼る",
      howTo:
        "bsky.app の設定のプライバシーとセキュリティにあるアプリパスワードで新しいパスワードを作って貼る。普段のパスワードは使わない",
      fields: [
        {
          name: FIELD.identifier,
          label: "ハンドル（例: name.bsky.social）",
          secret: false,
          optional: false,
        },
        { name: FIELD.appCredential, label: "アプリパスワード", secret: true, optional: false },
      ],
      renews: false,
    },
  ],
  pull: pullBluesky,
  renew: Effect.succeed,
};
