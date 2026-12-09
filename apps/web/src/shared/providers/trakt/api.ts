import { CREDENTIAL_FIELD } from "#/shared/providers/credential-field";

/** @hime5 web.providers.trakt.api */
export const API = "https://api.trakt.tv";
/** @hime5 web.providers.trakt.api.web */
export const WEB = "https://trakt.tv";
/** @hime5 web.providers.trakt.api.limit */
export const LIMIT = 100;
export const FIELD = {
  user: CREDENTIAL_FIELD.user,
  clientId: CREDENTIAL_FIELD.clientId,
} as const;
