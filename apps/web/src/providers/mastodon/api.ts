import { CREDENTIAL_FIELD } from "#/providers/credential-field";

/** @hime5 web.providers.mastodon.api.limit */
export const LIMIT = 40;
export const FIELD = {
  instance: CREDENTIAL_FIELD.instance,
  accessToken: CREDENTIAL_FIELD.accessToken,
} as const;
