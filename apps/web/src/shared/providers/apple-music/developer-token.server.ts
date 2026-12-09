import { Clock, Effect } from "effect";
import { SignJWT, importPKCS8 } from "jose";

import type { Credential } from "#/shared/connection";
import { requireField } from "#/shared/providers/credential-field";
import { CredentialRejected } from "#/shared/providers/model/credential-rejected";

import { FIELD } from "./api.ts";

/** @hime5 web.providers.apple-music.developer-token.algorithm */
const ALGORITHM = "ES256";
/** @hime5 web.providers.apple-music.developer-token.token-ttl-seconds */
const TOKEN_TTL_SECONDS = 43_200;
/** @hime5 web.providers.apple-music.developer-token.ms-per-second */
const MS_PER_SECOND = 1000;

export const signDeveloperToken = (
  credential: Credential,
): Effect.Effect<string, CredentialRejected> =>
  Effect.gen(function* sign() {
    const teamId = yield* requireField(credential, FIELD.teamId);
    const keyId = yield* requireField(credential, FIELD.keyId);
    const privateKey = yield* requireField(credential, FIELD.privateKey);
    const issuedAt = Math.floor((yield* Clock.currentTimeMillis) / MS_PER_SECOND);
    const key = yield* Effect.tryPromise({
      try: () => importPKCS8(privateKey, ALGORITHM),
      catch: () => CredentialRejected.make({ message: "MusicKit の秘密鍵が読めない" }),
    });
    return yield* Effect.promise(() =>
      new SignJWT({})
        .setProtectedHeader({ alg: ALGORITHM, kid: keyId })
        .setIssuer(teamId)
        .setIssuedAt(issuedAt)
        .setExpirationTime(issuedAt + TOKEN_TTL_SECONDS)
        .sign(key),
    );
  }).pipe(Effect.withSpan("apple-music.developer-token"));
