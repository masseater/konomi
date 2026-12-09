import { Effect } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { requireField } from "#/shared/providers/credential-field";
import { fetchJson } from "#/shared/providers/http.server";
import { flatMapEach, followedCreatorsAt } from "#/shared/providers/observe";
import type { Fetching, Observing } from "#/shared/providers/observe";
import { pullOf } from "#/shared/providers/pull-of.server";

import { FollowingPage, MylistIndex, MylistPage } from "./schemas.ts";
import { personOf } from "./subjects.ts";
import { apiUrlOf, firstPageUrl, pullVideos, stampedVideosOf } from "./videos.server.ts";

/** @hime5 web.providers.niconico.pull.backfill-pages */
const BACKFILL_PAGES = 10;
/** @hime5 web.providers.niconico.pull.session-cookie */
export const SESSION_COOKIE = "user_session";
/** @hime5 web.providers.niconico.pull.session-field */
export const SESSION_FIELD = "userSession";

const headersOf = (session: string): Readonly<Record<string, string>> => ({
  Cookie: `${SESSION_COOKIE}=${session}`,
  "X-Frontend-Id": "6",
  "X-Frontend-Version": "0",
  "X-Niconico-Language": "ja-jp",
});

const pullMylists = ({ headers, fetchedAt }: Fetching): Observing =>
  fetchJson({ url: apiUrlOf("/v1/users/me/mylists"), headers, schema: MylistIndex }).pipe(
    Effect.flatMap(({ data }) =>
      flatMapEach(data.mylists, ({ id, name }) =>
        fetchJson({
          url: firstPageUrl(`/v1/users/me/mylists/${id}`),
          headers,
          schema: MylistPage,
        }).pipe(
          Effect.map(({ data: { mylist } }) =>
            stampedVideosOf({ kind: SIGNAL_KIND.collected, context: name })(fetchedAt)(
              mylist.items,
            ),
          ),
        ),
      ),
    ),
  );

const pullFollowing = ({ headers, fetchedAt }: Fetching): Observing =>
  fetchJson({
    url: firstPageUrl("/v1/users/me/following/users"),
    headers,
    schema: FollowingPage,
  }).pipe(
    Effect.map(({ data }) =>
      followedCreatorsAt(({ id, nickname }: (typeof data.items)[number]) =>
        personOf({ id: String(id), name: nickname }),
      )(fetchedAt)(data.items),
    ),
  );

export const pullNiconico = pullOf({
  provider: "niconico",
  cursor: "backfilled",
  backfill: BACKFILL_PAGES,
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* niconico() {
      const session = yield* requireField(credential, SESSION_FIELD);
      const headers = headersOf(session);
      return [
        ...(yield* pullVideos({ headers, pages, fetchedAt })),
        ...(yield* pullMylists({ headers, fetchedAt })),
        ...(yield* pullFollowing({ headers, fetchedAt })),
      ];
    }),
});
