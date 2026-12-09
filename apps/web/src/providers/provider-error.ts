import type { CredentialRejected } from "./credential-rejected.ts";
import type { ProviderUnavailable } from "./provider-unavailable.ts";

/** @hime5 web.providers.model.provider-error */
export type ProviderError = CredentialRejected | ProviderUnavailable;
