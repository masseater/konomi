import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullMyAnimeList } from "./pull.server.ts";

export const myanimelist: Provider = {
  id: PROVIDER_ID.myanimelist,
  name: "MyAnimeList",
  methods: [
    {
      id: "clientId",
      label: "Client ID とユーザー名を貼る",
      howTo:
        "myanimelist.net/apiconfig で API のクライアントを作り、Client ID を貼る。アニメとマンガのリストは公開の情報なので、ユーザーの許可は要らない",
      fields: [
        { name: FIELD.user, label: "ユーザー名", secret: false, optional: false },
        { name: FIELD.clientId, label: "Client ID", secret: true, optional: false },
      ],
      renews: false,
    },
  ],
  pull: pullMyAnimeList,
  renew: Effect.succeed,
};
