import { Clock, Effect, Option, String as Str, pipe } from "effect";
import { parse } from "node-html-parser";
import { Secret, TOTP } from "otpauth";

import type { Credential } from "#/connection";
import { fieldOf, renewedField } from "#/providers/credential-field";
import { CredentialRejected } from "#/providers/credential-rejected";
import { browse } from "#/providers/http.server";
import type { Browser } from "#/providers/http.server";
import type { ProviderError } from "#/providers/provider";
import { ProviderUnavailable } from "#/providers/provider-unavailable";

import { SESSION_COOKIE, SESSION_FIELD } from "./pull.server.ts";

/** @hime5 web.providers.niconico.login.login-origin */
const LOGIN_ORIGIN = "https://account.nicovideo.jp";
/** @hime5 web.providers.niconico.login.login-page */
const LOGIN_PAGE = `${LOGIN_ORIGIN}/login`;
/** @hime5 web.providers.niconico.login.mfa-marker */
const MFA_MARKER = "oneTimePw";
/** @hime5 web.providers.niconico.login.form-selector */
const FORM_SELECTOR = "form[action]";
/** @hime5 web.providers.niconico.login.action-attr */
const ACTION_ATTR = "action";
/** @hime5 web.providers.niconico.login.device-name */
const DEVICE_NAME = "konomi";

/** @hime5 web.providers.niconico.login */
type Login = Readonly<{ mail: string; password: string; totpSecret: Option.Option<string> }>;

const loginOf = (credential: Credential): Effect.Effect<Login, CredentialRejected> =>
  pipe(
    Option.all({ mail: fieldOf(credential, "mail"), password: fieldOf(credential, "password") }),
    Option.map((pair) => ({ ...pair, totpSecret: fieldOf(credential, "totpSecret") })),
    Effect.fromOption,
    Effect.mapError(() =>
      CredentialRejected.make({ message: "user_session が切れた。新しい値を貼り直す" }),
    ),
  );

const mfaActionOf = (page: string, base: string): Effect.Effect<string, ProviderUnavailable> =>
  pipe(
    Option.fromNullishOr(parse(page).querySelector(FORM_SELECTOR)),
    Option.flatMap((form) => Option.fromUndefinedOr(form.getAttribute(ACTION_ATTR))),
    Option.filter(Str.isNonEmpty),
    Option.map((action) => new URL(action, base).href),
    Effect.fromOption,
    Effect.mapError(() => ProviderUnavailable.make({ message: "niconico changed its MFA page" })),
  );

const oneTimeCode = (secret: string): Effect.Effect<string> =>
  Clock.currentTimeMillis.pipe(
    Effect.map((timestamp) =>
      new TOTP({ secret: Secret.fromBase32(secret) }).generate({ timestamp }),
    ),
  );

const signIn =
  (login: Login) =>
  (browser: Browser): Effect.Effect<string, ProviderError> =>
    Effect.gen(function* attempt() {
      yield* browser.open(LOGIN_PAGE);
      const submitted = yield* browser.submit({
        url: `${LOGIN_ORIGIN}/login/redirector`,
        fields: { mail_tel: login.mail, password: login.password },
      });
      const signedIn = yield* browser.cookie(SESSION_COOKIE);
      if (Option.isNone(signedIn) && Str.includes(MFA_MARKER)(submitted.text)) {
        const secret = yield* Effect.fromOption(login.totpSecret).pipe(
          Effect.mapError(() =>
            CredentialRejected.make({
              message: "二段階認証が要る。認証アプリのシークレットも登録する",
            }),
          ),
        );
        yield* browser.submit({
          url: yield* mfaActionOf(submitted.text, submitted.url),
          fields: {
            otp: yield* oneTimeCode(secret),
            loginBtn: "ログイン",
            is_mfa_trusted_device: "true",
            device_name: DEVICE_NAME,
          },
        });
      }
      return yield* browser.cookie(SESSION_COOKIE).pipe(
        Effect.flatMap(Effect.fromOption),
        Effect.mapError(() =>
          CredentialRejected.make({
            message:
              "niconico にログインできなかった。メールアドレスとパスワードとシークレットを確かめる",
          }),
        ),
      );
    });

export const renewNiconico = renewedField({
  field: SESSION_FIELD,
  span: "niconico.renew",
  create: (credential: Credential) =>
    loginOf(credential).pipe(Effect.flatMap((login) => browse(signIn(login)))),
});
