import { Effect } from "effect";

import type { Credential } from "#/shared/connection";
import { requireFields } from "#/shared/providers/credential-field";
import { fetchJson } from "#/shared/providers/http.server";
import type { ProviderError } from "#/shared/providers/model/provider";

import { FIELD, SERVICE } from "./api.ts";
import { Login, Session } from "./schemas.ts";

export const signIn = (credential: Credential): Effect.Effect<typeof Session.Type, ProviderError> =>
  requireFields(credential, { identifier: FIELD.identifier, password: FIELD.appCredential }).pipe(
    Effect.flatMap((body) =>
      fetchJson({
        url: `${SERVICE}/com.atproto.server.createSession`,
        headers: {},
        schema: Session,
        post: { payload: Login, value: body },
      }),
    ),
  );
