import { Effect } from "effect";

import type { Credential } from "#/connection";
import { requireFields } from "#/providers/credential-field";
import { fetchJson } from "#/providers/http.server";
import type { ProviderError } from "#/providers/provider";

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
