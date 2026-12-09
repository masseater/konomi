import { Effect } from "effect";

import type { Credential } from "#/connection";
import { requireField } from "#/providers/credential-field";
import type { Headers } from "#/providers/http.server";
import { OAUTH_FIELD, bearerHeadersOf } from "#/providers/oauth.server";
import type { ProviderError } from "#/providers/provider";

export const headersOf = (credential: Credential): Effect.Effect<Headers, ProviderError> =>
  Effect.zipWith(
    bearerHeadersOf(credential),
    requireField(credential, OAUTH_FIELD.clientId),
    (bearer, clientId) => ({ ...bearer, "Client-Id": clientId }),
  );
