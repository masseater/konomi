import { Effect, Match, Option, Record as Rec, Schema, String as Str, pipe } from "effect";

import { createRouter } from "#/shared/api/index.server";
import { auth } from "#/shared/auth/index.server";
import { PROVIDER_IDS } from "#/shared/config";
import { forgetConnection, saveCredential } from "#/shared/connection/index.server";
import { runRequest } from "#/shared/observability/index.server";
import { knowsMethod } from "#/shared/providers/index.server";

import {
  appleDeveloperTokenResponse,
  authorizeResponse,
  callbackResponse,
  ImportBody,
  importResponse,
  saveAppleUserTokenResponse,
} from "./handlers.server.ts";
import { statusOf } from "./status.server.ts";
import { syncAll } from "./sync.server.ts";

/** @hime5 web.ingest-history.routes.unauthorized */
const UNAUTHORIZED = 401;
/** @hime5 web.ingest-history.routes.bad-request */
const BAD_REQUEST = 400;

/** @hime5 web.ingest-history.routes.provider-params */
const ProviderParams = Schema.toStandardSchemaV1(
  Schema.Struct({ provider: Schema.Literals(PROVIDER_IDS) }),
);

/** @hime5 web.ingest-history.routes.credential-body */
const CredentialBody = Schema.toStandardSchemaV1(
  Schema.Struct({
    method: Schema.NonEmptyString,
    fields: Schema.Record(Schema.String, Schema.String),
  }),
);

/** @hime5 web.ingest-history.routes.user-token-body */
const UserTokenBody = Schema.toStandardSchemaV1(Schema.Struct({ token: Schema.NonEmptyString }));

/** @hime5 web.ingest-history.routes.callback-query */
const CallbackQuery = Schema.toStandardSchemaV1(
  Schema.Struct({
    code: Schema.optional(Schema.String),
    state: Schema.optional(Schema.String),
  }),
);

const isOwner = (request: Request): Effect.Effect<boolean> =>
  Effect.promise(() => auth.api.getSession({ headers: request.headers })).pipe(
    Effect.map((session) => session !== null),
  );

const rejectStranger = <Rejection>({
  request,
  reject,
}: Readonly<{ request: Request; reject: () => Rejection }>): Promise<Rejection | undefined> =>
  runRequest(
    isOwner(request).pipe(
      Effect.map((owner) =>
        pipe(
          Option.some(owner),
          Option.filter((signedIn) => !signedIn),
          Option.map(reject),
          Option.getOrUndefined,
        ),
      ),
    ),
  );

const filledFields = (fields: Readonly<Record<string, string>>): Record<string, string> =>
  pipe(
    fields,
    Rec.map((value) => Str.trim(value)),
    Rec.filter((value) => Str.isNonEmpty(value)),
  );

/** @hime5 web.ingest-history.routes.connection-routes */
export const connectionRoutes = createRouter("/api/connections")
  .onBeforeHandle(({ request, status }) =>
    rejectStranger({ request, reject: () => status(UNAUTHORIZED, "sign in first") }),
  )
  .get("/", () => runRequest(statusOf))
  .put(
    "/:provider",
    ({ params, body, status }) =>
      Match.value(knowsMethod(body.method)(params.provider)).pipe(
        Match.when(true, () =>
          runRequest(
            saveCredential({
              provider: params.provider,
              credential: { method: body.method, fields: filledFields(body.fields) },
            }),
          ),
        ),
        Match.orElse(() => status(BAD_REQUEST, "unknown method")),
      ),
    { params: ProviderParams, body: CredentialBody },
  )
  .delete("/:provider", ({ params }) => runRequest(forgetConnection(params.provider)), {
    params: ProviderParams,
  })
  .post(
    "/:provider/imports",
    ({ params, body }) =>
      runRequest(
        importResponse({ provider: params.provider, ...body, fields: filledFields(body.fields) }),
      ),
    { params: ProviderParams, body: ImportBody },
  )
  .get("/:provider/authorize", ({ params }) => runRequest(authorizeResponse(params.provider)), {
    params: ProviderParams,
  })
  .get(
    "/:provider/callback",
    ({ params, query }) => runRequest(callbackResponse({ provider: params.provider, query })),
    {
      params: ProviderParams,
      query: CallbackQuery,
    },
  )
  .get("/apple-music/developer-token", () => runRequest(appleDeveloperTokenResponse))
  .put(
    "/apple-music/user-token",
    ({ body }) => runRequest(saveAppleUserTokenResponse(body.token)),
    {
      body: UserTokenBody,
    },
  )
  .post("/sync", () => runRequest(syncAll));

export type ConnectionRoutes = typeof connectionRoutes;

export type { ImportView, ProviderState } from "./status.server.ts";
