import { Effect } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { requireField } from "#/shared/providers/credential-field";
import { OAUTH_FIELD } from "#/shared/providers/oauth.server";
import { collectPages } from "#/shared/providers/paging.server";
import { pullOf } from "#/shared/providers/pull-of.server";

import { TIMELINES } from "./api.ts";
import { postsPage } from "./posts.server.ts";
import { logObservationsOf } from "./subjects.ts";

/** @hime5 web.providers.twilog.pull.first */
const FIRST = 1;

export const pullTwilog = pullOf({
  provider: "twilog",
  cursor: "backfilled",
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* twilog() {
      const accessToken = yield* requireField(credential, OAUTH_FIELD.accessToken);
      const likes = yield* collectPages({
        first: String(FIRST),
        pages,
        fetchPage: (page) =>
          postsPage({ accessToken, timeline: TIMELINES.likes, page: Number(page) }),
      });
      const bookmarks = yield* collectPages({
        first: String(FIRST),
        pages,
        fetchPage: (page) =>
          postsPage({ accessToken, timeline: TIMELINES.bookmarks, page: Number(page) }),
      });
      const observations = [
        ...logObservationsOf(SIGNAL_KIND.endorsed)(fetchedAt)(likes),
        ...logObservationsOf(SIGNAL_KIND.collected)(fetchedAt)(bookmarks),
      ];
      return observations;
    }),
});
