import { Schema } from "effect";

/** @hime5 web.connection.credential.credential-schema */
export const CredentialSchema = Schema.Struct({
  method: Schema.NonEmptyString,
  fields: Schema.Record(Schema.String, Schema.String),
});

export type Credential = typeof CredentialSchema.Type;
