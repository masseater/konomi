import { Effect } from "effect";

import type { Credential } from "#/shared/connection";
import { requireField } from "#/shared/providers/credential-field";
import type { Headers } from "#/shared/providers/http.server";
import type { ProviderError } from "#/shared/providers/model/provider";
import { OAUTH_FIELD, bearerHeadersOf } from "#/shared/providers/oauth.server";

export const headersOf = (credential: Credential): Effect.Effect<Headers, ProviderError> =>
  Effect.zipWith(
    bearerHeadersOf(credential),
    requireField(credential, OAUTH_FIELD.clientId),
    (bearer, clientId) => ({ ...bearer, "Client-Id": clientId }),
  );
