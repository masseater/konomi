import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullFilmarks } from "./pull.server.ts";

export const filmarks: Provider = {
  id: PROVIDER_ID.filmarks,
  name: "Filmarks",
  methods: [
    {
      id: "user",
      label: "ユーザー ID を入れる",
      howTo:
        "filmarks.com/users/<ユーザー ID> の <ユーザー ID> の部分を入れる。公開している映画とドラマの Mark と、Clip（観たい）を読む",
      fields: [{ name: FIELD.user, label: "ユーザー ID", secret: false, optional: false }],
      renews: false,
    },
  ],
  pull: pullFilmarks,
  renew: Effect.succeed,
};
