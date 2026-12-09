import { Array as Arr } from "effect";
import type { Effect, Option } from "effect";

import type { ProviderId } from "#/shared/config";
import type { Credential } from "#/shared/connection";
import type { Observation } from "#/shared/signal";

import type { ImportRejected } from "./import-rejected.ts";
import type { ProviderError } from "./provider-error.ts";

/** @hime5 web.providers.model.provider.credential-field */
export type CredentialField = Readonly<{
  name: string;
  label: string;
  secret: boolean;
  optional: boolean;
}>;

/** @hime5 web.providers.model.provider.discovery */
export type Discovery = Readonly<{ issuer: string; registration: string; resource: string }>;

/** @hime5 web.providers.model.provider.authorization */
export type Authorization = Readonly<{
  authorizeUrl: string;
  tokenUrl: string;
  scopes: readonly string[];
  params: Readonly<Record<string, string>>;
  clientAuthentication?: "basic" | "body";
  discovery?: Discovery;
}>;

/** @hime5 web.providers.model.provider.credential-method */
export type CredentialMethod = Readonly<{
  id: string;
  label: string;
  howTo: string;
  fields: readonly CredentialField[];
  renews: boolean;
  authorization?: Authorization;
  authorizePath?: string;
}>;

/** @hime5 web.providers.model.provider.import-row */
export type ImportRow = Readonly<Record<string, string>>;

/** @hime5 web.providers.model.provider.import-input */
export type ImportInput = Readonly<{
  rows: readonly ImportRow[];
  fields: Readonly<Record<string, string>>;
}>;

/** @hime5 web.providers.model.provider.import-format */
export type ImportFormat = Readonly<{
  id: string;
  label: string;
  howTo: string;
  fields: readonly CredentialField[];
  observe: (input: ImportInput) => Effect.Effect<readonly Observation[], ImportRejected>;
}>;

/** @hime5 web.providers.model.provider.pull-input */
export type PullInput = Readonly<{ credential: Credential; cursor: string }>;

/** @hime5 web.providers.model.provider.pulled */
export type Pulled = Readonly<{
  observations: readonly Observation[];
  cursor: string;
  credential?: Credential;
}>;

/** @hime5 web.providers.model.provider */
export type Provider = Readonly<{
  id: ProviderId;
  name: string;
  methods: readonly CredentialMethod[];
  pull: (input: PullInput) => Effect.Effect<Pulled, ProviderError>;
  renew: (credential: Credential) => Effect.Effect<Credential, ProviderError>;
  imports?: readonly ImportFormat[];
}>;

export const methodOf =
  (id: string) =>
  (provider: Provider): Option.Option<CredentialMethod> =>
    Arr.findFirst(provider.methods, (method) => method.id === id);

export type { ProviderError } from "./provider-error.ts";
