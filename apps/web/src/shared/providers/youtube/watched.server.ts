import { Array as Arr, Effect, Option, pipe } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import type { Credential } from "#/shared/connection";
import { fieldOf } from "#/shared/providers/credential-field";
import { freshOf } from "#/shared/providers/fresh";
import { datedObservationsOf } from "#/shared/providers/observe";
import type { Fetched } from "#/shared/providers/observe";
import type { Observation } from "#/shared/signal";

import { HISTORY_FIELD } from "./api.ts";
import { pullHistory } from "./history.server.ts";
import { videoSubjectOf } from "./subjects.ts";
import type { VideoParts } from "./subjects.ts";

/** @hime5 web.providers.youtube.watched.kept-history */
const KEPT_HISTORY = 50;

/** @hime5 web.providers.youtube.watched */
export type Watched = Readonly<{
  observations: readonly Observation[];
  history: readonly string[];
}>;

const observeWatched = datedObservationsOf({
  kind: SIGNAL_KIND.consumed,
  subjectOf: (video: VideoParts) => Option.some(videoSubjectOf(video)),
});

const watchedOf =
  ({ previous, fetchedAt }: Readonly<{ previous: readonly string[]; fetchedAt: number }>) =>
  (videos: readonly VideoParts[]): Watched => {
    const ids = pipe(
      videos,
      Arr.map(({ id }) => id),
    );
    const fresh = freshOf({ previous, current: ids });
    return {
      observations: pipe(videos, Arr.take(fresh.length), observeWatched(fetchedAt)),
      history: pipe(ids, Arr.take(KEPT_HISTORY)),
    };
  };

export const pullWatched = ({
  credential,
  previous,
  fetchedAt,
}: Readonly<{
  credential: Credential;
  previous: readonly string[];
  fetchedAt: number;
}>): Fetched<Watched> =>
  Option.match(fieldOf(credential, HISTORY_FIELD), {
    onNone: () => Effect.succeed({ observations: [], history: previous }),
    onSome: (value) => pullHistory(value).pipe(Effect.map(watchedOf({ previous, fetchedAt }))),
  });
