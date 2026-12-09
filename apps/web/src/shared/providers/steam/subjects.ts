import { Option, pipe } from "effect";

import { libraryObservationsOf } from "#/shared/providers/library-observations";
import type { SubjectInput } from "#/shared/signal";

import { STORE } from "./api.ts";
import type { SteamGame } from "./schemas.ts";

/** @hime5 web.providers.steam.subjects.ms-per-second */
const MS_PER_SECOND = 1000;
/** @hime5 web.providers.steam.subjects.never-played */
const NEVER_PLAYED = 0;

const gameOf = (game: SteamGame): Option.Option<SubjectInput> =>
  pipe(
    Option.fromNullishOr(game.name),
    Option.map((title) => ({
      provider: "steam" as const,
      externalId: String(game.appid),
      type: "game" as const,
      title,
      url: `${STORE}/app/${game.appid}`,
      credits: [],
      tags: [],
    })),
  );

const lastPlayedOf = (game: SteamGame): Option.Option<number> =>
  pipe(
    Option.fromNullishOr(game.rtime_last_played),
    Option.filter((seconds) => seconds > NEVER_PLAYED),
    Option.map((seconds) => seconds * MS_PER_SECOND),
  );

export const gamesObservedAt = libraryObservationsOf({
  subjectOf: gameOf,
  collectedAtOf: (_game: SteamGame, fetchedAt: number): number => fetchedAt,
  lastPlayedAtOf: lastPlayedOf,
});
