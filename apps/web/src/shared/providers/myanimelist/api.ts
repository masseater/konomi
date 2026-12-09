import { CREDENTIAL_FIELD } from "#/shared/providers/credential-field";

/** @hime5 web.providers.myanimelist.api */
export const API = "https://api.myanimelist.net/v2";
/** @hime5 web.providers.myanimelist.api.web */
export const WEB = "https://myanimelist.net";
/** @hime5 web.providers.myanimelist.api.limit */
export const LIMIT = 100;
export const FIELD = {
  user: CREDENTIAL_FIELD.user,
  clientId: CREDENTIAL_FIELD.clientId,
} as const;
/** @hime5 web.providers.myanimelist.api.list */
export const LIST = { anime: "anime", manga: "manga" } as const;
export const LISTS = [LIST.anime, LIST.manga] as const;
