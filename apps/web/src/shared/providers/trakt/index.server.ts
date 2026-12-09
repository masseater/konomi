import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullTrakt } from "./pull.server.ts";

export const trakt: Provider = {
  id: PROVIDER_ID.trakt,
  name: "Trakt",
  methods: [
    {
      id: "clientId",
      label: "Client ID とユーザー名を貼る",
      howTo:
        "trakt.tv/oauth/applications でアプリを作り、Client ID を貼る。視聴履歴と評価を公開にしていれば、ユーザーの許可は要らない",
      fields: [
        { name: FIELD.user, label: "ユーザー名", secret: false, optional: false },
        { name: FIELD.clientId, label: "Client ID", secret: true, optional: false },
      ],
      renews: false,
    },
  ],
  pull: pullTrakt,
  renew: Effect.succeed,
};
