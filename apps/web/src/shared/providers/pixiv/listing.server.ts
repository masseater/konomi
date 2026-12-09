import { parseNextUrl } from "@book000/pixivts";
import type { ParsedNextUrl, PixivError, Result } from "@book000/pixivts";
import { Effect, Match, Option, String as Str } from "effect";

import { CredentialRejected } from "#/shared/providers/model/credential-rejected";
import type { ProviderError } from "#/shared/providers/model/provider";
import { ProviderUnavailable } from "#/shared/providers/model/provider-unavailable";
import { flatMapEach } from "#/shared/providers/observe";
import { collectPages } from "#/shared/providers/paging.server";
import type { Page } from "#/shared/providers/paging.server";

import { FIRST_PAGE } from "./api.ts";

/** @hime5 web.providers.pixiv.listing.paged */
export type Paged = Readonly<{ nextUrl: string | null }>;

type Listing<Body extends Paged, Item> = Readonly<{
  name: string;
  list: (cursor: Readonly<ParsedNextUrl>) => PromiseLike<Result<Body, PixivError>>;
  itemsOf: (body: Body) => readonly Item[];
}>;

const failureOf = (error: Readonly<PixivError>): ProviderError =>
  Match.value(error).pipe(
    Match.when({ type: "auth_failed" }, () =>
      CredentialRejected.make({ message: "pixiv のログインが切れた。refresh token を取り直す" }),
    ),
    Match.orElse(({ type }) =>
      ProviderUnavailable.make({ message: `pixiv を読めなかった (${type})` }),
    ),
  );

const cursorOf = (url: string): ParsedNextUrl =>
  Match.value(Str.isEmpty(url)).pipe(
    Match.when(true, (): ParsedNextUrl => ({})),
    Match.orElse(() => parseNextUrl(url)),
  );

const fetchPageOf =
  <Body extends Paged, Item>({ name, list, itemsOf }: Listing<Body, Item>) =>
  (url: string): Effect.Effect<Page<Item>, ProviderError> =>
    Effect.tryPromise({
      try: () => list(cursorOf(url)),
      catch: (cause) =>
        ProviderUnavailable.make({ message: `pixiv の ${name} を読めなかった: ${String(cause)}` }),
    }).pipe(
      Effect.flatMap((result) =>
        result.match(
          (body): Effect.Effect<Page<Item>, ProviderError> =>
            Effect.succeed({ items: itemsOf(body), next: Option.fromNullishOr(body.nextUrl) }),
          (failure): Effect.Effect<Page<Item>, ProviderError> => Effect.fail(failureOf(failure)),
        ),
      ),
      Effect.withSpan("pixiv.list", { attributes: { name } }),
    );

export const collectRestricted =
  (pages: number) =>
  <Restrict extends number | string, Body extends Paged, Item>({
    prefix,
    restricts,
    list,
    itemsOf,
  }: Readonly<{
    prefix: string;
    restricts: readonly Restrict[];
    list: (
      cursor: Readonly<ParsedNextUrl>,
      restrict: Restrict,
    ) => PromiseLike<Result<Body, PixivError>>;
    itemsOf: (body: Body) => readonly Item[];
  }>): Effect.Effect<readonly Item[], ProviderError> =>
    flatMapEach(restricts, (restrict) =>
      collectPages({
        first: FIRST_PAGE,
        pages,
        fetchPage: fetchPageOf({
          name: `${prefix}-${restrict}`,
          list: (cursor) => list(cursor, restrict),
          itemsOf,
        }),
      }),
    );
