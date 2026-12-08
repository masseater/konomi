import type { Credential } from "#/shared/connection";
import { fieldOf, optionalBearerOf } from "#/shared/providers/credential-field";
import type { Headers } from "#/shared/providers/http.server";

import { FIELD } from "./api.ts";

export const headersOf = (credential: Credential): Headers => ({
  Accept: "application/vnd.github.star+json",
  "X-GitHub-Api-Version": "2022-11-28",
  ...optionalBearerOf(fieldOf(credential, FIELD.token)),
});
