import { Array as Arr, Effect, Match, Option, pipe } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { cursorStateOf } from "#/shared/providers/cursor-state";
import { fetchJson } from "#/shared/providers/http.server";
import { datedObservationsOf, observationsOf } from "#/shared/providers/observe";
import type { Fetched, Observing } from "#/shared/providers/observe";
import { collectPages, pagesFor } from "#/shared/providers/paging.server";
import { pullOf } from "#/shared/providers/pull-of.server";

import { accountOf, methodUrl, nextOf } from "./methods.ts";
import type { Account } from "./methods.ts";
import { Cursor, LovedTracks, RecentTracks } from "./schemas.ts";
import type { LastfmTrack } from "./schemas.ts";
import { trackOf } from "./subjects.ts";

/** @hime5 web.providers.lastfm.pull.cursor-state */
const cursorState = cursorStateOf(Cursor)({ backfilled: false });
/** @hime5 web.providers.lastfm.pull.ms-per-second */
const MS_PER_SECOND = 1000;
/** @hime5 web.providers.lastfm.pull.next-page */
const NEXT_PAGE = 1;

const scrobbledAt = (track: LastfmTrack): Option.Option<number> =>
  pipe(
    Option.fromNullishOr(track.date),
    Option.map(({ uts }) => uts * MS_PER_SECOND),
  );

const lovedObservationsOf = datedObservationsOf({
  kind: SIGNAL_KIND.endorsed,
  subjectOf: (track: LastfmTrack) => Option.some(trackOf(track)),
  occurredAtOf: (track) => Option.getOrUndefined(scrobbledAt(track)),
});

const pullScrobbles = ({
  account,
  pages,
  fromUts,
}: Readonly<{ account: Account; pages: number; fromUts: Option.Option<number> }>): Fetched<
  readonly LastfmTrack[]
> => {
  const from = pipe(
    fromUts,
    Option.map((uts) => ({ from: String(uts + NEXT_PAGE) })),
    Option.getOrElse(() => ({})),
  );
  return collectPages({
    first: methodUrl({
      account,
      method: "user.getrecenttracks",
      params: { extended: "1", ...from },
    }),
    pages,
    fetchPage: (url) =>
      fetchJson({ url, headers: {}, schema: RecentTracks }).pipe(
        Effect.map(({ recenttracks }) => nextOf(url)(recenttracks)),
      ),
  });
};

const pullLoved = ({
  account,
  pages,
  fetchedAt,
}: Readonly<{ account: Account; pages: number; fetchedAt: number }>): Observing =>
  collectPages({
    first: methodUrl({ account, method: "user.getlovedtracks", params: {} }),
    pages,
    fetchPage: (url) =>
      fetchJson({ url, headers: {}, schema: LovedTracks }).pipe(
        Effect.map(({ lovedtracks }) => nextOf(url)(lovedtracks)),
      ),
  }).pipe(Effect.map(lovedObservationsOf(fetchedAt)));

const playsOf = observationsOf(SIGNAL_KIND.consumed)((track: LastfmTrack) =>
  Option.map(scrobbledAt(track), (occurredAtMs) => ({
    occurredAtMs,
    subject: trackOf(track),
  })),
);

const latestUtsOf = (
  tracks: readonly LastfmTrack[],
  previous: Option.Option<number>,
): Option.Option<number> =>
  pipe(
    tracks,
    Arr.map((track) => Option.map(Option.fromNullishOr(track.date), ({ uts }) => uts)),
    Arr.getSomes,
    Arr.appendAll(Option.toArray(previous)),
    Arr.match({ onEmpty: Option.none, onNonEmpty: (all) => Option.some(Math.max(...all)) }),
  );

export const pullLastfm = pullOf({
  provider: "lastfm",
  state: cursorState,
  pull: ({ credential, state, fetchedAt }) =>
    Effect.gen(function* lastfm() {
      const account = yield* accountOf(credential);
      const pages = pagesFor(state.backfilled);
      const fromUts = Option.fromUndefinedOr(state.latestUts);
      const scrobbles = yield* pullScrobbles({ account, pages, fromUts });
      const loved = yield* pullLoved({ account, pages, fetchedAt });
      const latestUts = latestUtsOf(scrobbles, fromUts);
      return {
        observations: [...playsOf(scrobbles), ...loved],
        state: Match.value(latestUts).pipe(
          Match.when(Option.isSome, ({ value }) => ({ backfilled: true, latestUts: value })),
          Match.orElse(() => ({ backfilled: true })),
        ),
      };
    }),
});
