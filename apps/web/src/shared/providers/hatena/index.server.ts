import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullHatena } from "./pull.server.ts";

export const hatena: Provider = {
  id: PROVIDER_ID.hatena,
  name: "はてなブックマーク",
  methods: [
    {
      id: "user",
      label: "はてな ID を入れる",
      howTo:
        "b.hatena.ne.jp/<はてな ID>/bookmark を開いて、URL の <はてな ID> の部分を入れる。ブックマークを非公開にしていると読めない",
      fields: [{ name: FIELD.user, label: "はてな ID", secret: false, optional: false }],
      renews: false,
    },
  ],
  pull: pullHatena,
  renew: Effect.succeed,
};
