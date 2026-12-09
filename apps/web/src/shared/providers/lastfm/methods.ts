import { Option, pipe } from "effect";
import type { Effect } from "effect";

import { requireFields } from "#/shared/providers/credential-field";
import type { ProviderError, PullInput } from "#/shared/providers/model/provider";
import type { Page } from "#/shared/providers/paging.server";
import { urlWith } from "#/shared/providers/url-with";

import { API, FIELD, LIMIT } from "./api.ts";
import type { LastfmTrack, LastfmTrackPage } from "./schemas.ts";
import { tracksOf } from "./subjects.ts";

/** @hime5 web.providers.lastfm.methods.next-page */
const NEXT_PAGE = 1;

/** @hime5 web.providers.lastfm.methods.account */
export type Account = Readonly<{ user: string; apiKey: string }>;

export const accountOf = (
  credential: PullInput["credential"],
): Effect.Effect<Account, ProviderError> =>
  requireFields(credential, { user: FIELD.user, apiKey: FIELD.apiKey });

export const methodUrl = ({
  account,
  method,
  params,
}: Readonly<{
  account: Account;
  method: string;
  params: Readonly<Record<string, string>>;
}>): string =>
  urlWith(API, {
    ...params,
    method,
    user: account.user,
    api_key: account.apiKey,
    format: "json",
    limit: String(LIMIT),
  });

export const nextOf =
  (url: string) =>
  (page: LastfmTrackPage): Page<LastfmTrack> => ({
    items: tracksOf(page.track),
    next: pipe(
      Option.some(page["@attr"]),
      Option.filter(({ page: current, totalPages }) => current < totalPages),
      Option.map(({ page: current }) => urlWith(url, { page: String(current + NEXT_PAGE) })),
    ),
  });
