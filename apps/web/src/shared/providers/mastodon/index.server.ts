import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullMastodon } from "./pull.server.ts";

export const mastodon: Provider = {
  id: PROVIDER_ID.mastodon,
  name: "Mastodon",
  methods: [
    {
      id: "accessToken",
      label: "サーバーの URL とアクセストークンを貼る",
      howTo:
        "自分のサーバーの「設定 → 開発」で、read:favourites・read:bookmarks・read:follows・read:accounts の権限を付けたアプリを作り、アクセストークンを貼る",
      fields: [
        { name: FIELD.instance, label: "サーバーの URL", secret: false, optional: false },
        { name: FIELD.accessToken, label: "アクセストークン", secret: true, optional: false },
      ],
      renews: false,
    },
  ],
  pull: pullMastodon,
  renew: Effect.succeed,
};
