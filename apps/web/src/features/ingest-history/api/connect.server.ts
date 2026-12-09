import { env } from "cloudflare:workers";
import { Array as Arr, Effect, Option, pipe } from "effect";

import type { ProviderId } from "#/shared/config";
import { openCredential, replaceCredential } from "#/shared/connection/index.server";
import { CredentialRejected } from "#/shared/providers";
import type { ProviderError } from "#/shared/providers";
import {
  connectionOf,
  grantFor,
  PROVIDERS,
  startFor,
  stateMatches,
} from "#/shared/providers/index.server";
import type { Authorizing } from "#/shared/providers/index.server";

/** @hime5 web.ingest-history.connect.home */
const HOME = "/";

export const redirectUriOf = (provider: ProviderId): string =>
  `${env.SITE_ORIGIN}/api/connections/${provider}/callback`;

const rejected = (message: string): CredentialRejected => CredentialRejected.make({ message });

const authorizingOf = (provider: ProviderId): Effect.Effect<Authorizing, CredentialRejected> =>
  connectionOf(provider).pipe(
    Effect.flatMap((found) =>
      openCredential(found).pipe(
        Effect.flatMap((credential) =>
          pipe(
            PROVIDERS[provider].methods,
            Arr.findFirst(({ id }) => id === credential.method),
            Option.flatMap(({ authorization }) => Option.fromUndefinedOr(authorization)),
            Option.map((authorization) => ({ authorization, credential })),
            Effect.fromOption,
            Effect.mapError(() => rejected("この方法は許可の画面を使わない")),
          ),
        ),
      ),
    ),
  );

export const startAuthorization = (provider: ProviderId): Effect.Effect<string, ProviderError> =>
  authorizingOf(provider).pipe(
    Effect.flatMap((authorizing) =>
      startFor({ provider, redirectUri: redirectUriOf(provider), ...authorizing }),
    ),
    Effect.withSpan("connect.start", { attributes: { provider } }),
  );

export const finishAuthorization = ({
  provider,
  code,
  state,
}: Readonly<{ provider: ProviderId; code: string; state: string }>): Effect.Effect<
  string,
  ProviderError
> =>
  Effect.gen(function* finish() {
    const { authorization, credential } = yield* authorizingOf(provider);
    if (!stateMatches(credential, state)) {
      return yield* rejected("許可の画面から戻った値が合わない。やり直す");
    }
    const redirectUri = redirectUriOf(provider);
    const authorized = yield* grantFor({
      authorization,
      grant: { kind: "code", code, redirectUri },
    })(credential);
    yield* replaceCredential({ provider, credential: authorized });
    return HOME;
  }).pipe(Effect.withSpan("connect.finish", { attributes: { provider } }));
