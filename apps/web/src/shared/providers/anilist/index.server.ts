import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullAniList } from "./pull.server.ts";

export const anilist: Provider = {
  id: PROVIDER_ID.anilist,
  name: "AniList",
  methods: [
    {
      id: "user",
      label: "ユーザー名を入れる",
      howTo:
        "アニメとマンガのリストは公開の情報なので、ユーザー名だけで読める。設定でリストを非公開にしていると読めない",
      fields: [{ name: FIELD.user, label: "ユーザー名", secret: false, optional: false }],
      renews: false,
    },
  ],
  pull: pullAniList,
  renew: Effect.succeed,
};
