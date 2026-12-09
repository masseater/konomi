import { Effect } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import type { Provider } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { pullListenbrainz } from "./pull.server.ts";

export const listenbrainz: Provider = {
  id: PROVIDER_ID.listenbrainz,
  name: "ListenBrainz",
  methods: [
    {
      id: "user",
      label: "ユーザー名を入れる",
      howTo:
        "listenbrainz.org/user/<ユーザー名>/ の <ユーザー名> の部分を入れる。聴いた曲と、ハートを付けた曲を公開の API で読む",
      fields: [{ name: FIELD.user, label: "ユーザー名", secret: false, optional: false }],
      renews: false,
    },
  ],
  pull: pullListenbrainz,
  renew: Effect.succeed,
};
