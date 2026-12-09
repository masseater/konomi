import { CREDENTIAL_FIELD } from "#/shared/providers/credential-field";

/** @hime5 web.providers.qiita.api */
export const API = "https://qiita.com/api/v2";
/** @hime5 web.providers.qiita.api.limit */
export const LIMIT = 100;
export const FIELD = {
  user: CREDENTIAL_FIELD.user,
  token: CREDENTIAL_FIELD.token,
} as const;
