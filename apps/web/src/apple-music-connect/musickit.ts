import { Effect, Option, Predicate, Schema, pipe } from "effect";

/** @hime5 web.apple-music-connect.musickit.app */
const APP = { name: "konomi", build: "1" } as const;

const taggedError = Schema.TaggedError;

export class MusicKitFailed extends taggedError<
  MusicKitFailed,
  { readonly brand: unique symbol }
>()("MusicKitFailed", { message: Schema.String }) {}

const failed = (message: string) => (): MusicKitFailed => MusicKitFailed.make({ message });

/** @hime5 web.apple-music-connect.musickit.invocation */
type Invocation = Readonly<{ target: unknown; name: string; args: readonly unknown[] }>;

const invocationOf = ({ target, name, args }: Invocation): Option.Option<() => Promise<unknown>> =>
  pipe(
    Option.liftPredicate(target, Predicate.isReadonlyObject),
    Option.map((found) => found[name]),
    Option.filter(Predicate.isFunction),
    Option.map((method) => () => Promise.resolve(method.apply(target, [...args]))),
  );

const call = (invocation: Invocation): Effect.Effect<unknown, MusicKitFailed> =>
  pipe(
    invocationOf(invocation),
    Effect.fromOption,
    Effect.mapError(failed(`MusicKit がまだ読み込まれていない（${invocation.name} が無い）`)),
    Effect.flatMap((run) =>
      Effect.tryPromise({ try: run, catch: failed(`MusicKit の ${invocation.name} が失敗した`) }),
    ),
  );

const decodeToken = Schema.decodeUnknownEffect(Schema.NonEmptyString);

export const authorizeMusicKit = (developerToken: string): Effect.Effect<string, MusicKitFailed> =>
  Effect.gen(function* authorize() {
    const root: unknown = globalThis;
    const musicKit = pipe(
      Option.liftPredicate(root, Predicate.isReadonlyObject),
      Option.map((found) => found["MusicKit"]),
      Option.getOrUndefined,
    );
    const instance = yield* call({
      target: musicKit,
      name: "configure",
      args: [{ developerToken, app: APP }],
    });
    const token = yield* call({ target: instance, name: "authorize", args: [] });
    return yield* decodeToken(token).pipe(Effect.mapError(failed("Apple ID の許可が取れなかった")));
  });
