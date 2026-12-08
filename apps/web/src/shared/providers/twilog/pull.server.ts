import { Effect } from "effect";

import { requireField } from "#/shared/providers/credential-field";
import type { ProviderError } from "#/shared/providers/model/provider";
import { OAUTH_FIELD } from "#/shared/providers/oauth.server";
import { collectPages } from "#/shared/providers/paging.server";
import { pullOf } from "#/shared/providers/pull-of.server";

import { TIMELINES } from "./api.ts";
import { postsPage } from "./posts.server.ts";
import type { Timeline } from "./posts.server.ts";
import type { TwilogLog } from "./schemas.ts";
import { logObservationsOf } from "./subjects.ts";

const FIRST = 1;

const timelineOf =
  ({ accessToken, pages }: Readonly<{ accessToken: string; pages: number }>) =>
  (timeline: Timeline): Effect.Effect<readonly TwilogLog[], ProviderError> =>
    collectPages({
      first: String(FIRST),
      pages,
      fetchPage: (page) => postsPage({ accessToken, timeline, page: Number(page) }),
    });

export const pullTwilog = pullOf({
  provider: "twilog",
  cursor: "backfilled",
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* twilog() {
      const timeline = timelineOf({
        accessToken: yield* requireField(credential, OAUTH_FIELD.accessToken),
        pages,
      });
      const likes = yield* timeline(TIMELINES.likes);
      const bookmarks = yield* timeline(TIMELINES.bookmarks);
      const observations = [
        ...logObservationsOf("endorsed")(fetchedAt)(likes),
        ...logObservationsOf("collected")(fetchedAt)(bookmarks),
      ];
      return observations;
    }),
});
