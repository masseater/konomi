import { Effect, Option, String as Str, pipe } from "effect";

import type { Credential } from "#/connection";
import { requireField } from "#/providers/credential-field";
import { CredentialRejected } from "#/providers/credential-rejected";

/** @hime5 web.providers.instance-origin.scheme */
const SCHEME = "://";

const withScheme = (text: string): string =>
  pipe(
    Option.liftPredicate(text, Str.includes(SCHEME)),
    Option.getOrElse(() => `https${SCHEME}${text}`),
  );

export const instanceOriginOf =
  (name: string) =>
  (credential: Credential): Effect.Effect<string, CredentialRejected> =>
    requireField(credential, name).pipe(
      Effect.flatMap((text) =>
        Effect.try({
          try: () => new URL(withScheme(text)).origin,
          catch: () => CredentialRejected.make({ message: `${name} が URL として読めない` }),
        }),
      ),
    );
