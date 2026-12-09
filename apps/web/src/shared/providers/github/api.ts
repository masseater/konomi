import { CREDENTIAL_FIELD } from "#/shared/providers/credential-field";

/** @hime5 web.providers.github.api */
export const API = "https://api.github.com";
/** @hime5 web.providers.github.api.limit */
export const LIMIT = 100;
export const FIELD = {
  user: CREDENTIAL_FIELD.user,
  token: CREDENTIAL_FIELD.token,
} as const;
