import { Effect } from "effect";

import { openCredential, replaceCredential } from "#/shared/connection/index.server";
import { connectionOf } from "#/shared/providers/connection-of.server";
import { withFields } from "#/shared/providers/credential-field";
import type { ProviderError } from "#/shared/providers/model/provider";

import { FIELD } from "./api.ts";
import { signDeveloperToken } from "./developer-token.server.ts";

/** @hime5 web.providers.apple-music.connect.provider */
const PROVIDER = "apple-music";

export const appleDeveloperToken: Effect.Effect<string, ProviderError> = connectionOf(
  PROVIDER,
).pipe(Effect.flatMap(openCredential), Effect.flatMap(signDeveloperToken));

export const saveAppleUserToken = (token: string): Effect.Effect<void, ProviderError> =>
  connectionOf(PROVIDER).pipe(
    Effect.flatMap(openCredential),
    Effect.flatMap((credential) =>
      replaceCredential({
        provider: PROVIDER,
        credential: withFields(credential, { [FIELD.userToken]: token }),
      }),
    ),
    Effect.withSpan("apple-music.save-user-token"),
  );
