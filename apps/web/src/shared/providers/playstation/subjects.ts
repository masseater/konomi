import { Option } from "effect";
import type { UserPlayedGamesResponse } from "psn-api";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { libraryObservationsOf } from "#/shared/providers/library-observations";
import { epochOr } from "#/shared/providers/observe";
import type { SubjectInput } from "#/shared/signal";

import { STORE } from "./api.ts";

/** @hime5 web.providers.playstation.subjects.played-game */
export type PlayedGame = Readonly<
  Pick<
    UserPlayedGamesResponse["titles"][number],
    "localizedName" | "firstPlayedDateTime" | "lastPlayedDateTime"
  > & {
    concept: Readonly<Pick<UserPlayedGamesResponse["titles"][number]["concept"], "id">>;
  }
>;

const gameOf = (game: PlayedGame): SubjectInput => ({
  provider: PROVIDER_ID.playstation,
  externalId: String(game.concept.id),
  type: SUBJECT_TYPE.game,
  title: game.localizedName,
  url: `${STORE}/concept/${game.concept.id}`,
  credits: [],
  tags: [],
});

export const playedObservationsOf = libraryObservationsOf({
  subjectOf: (game: PlayedGame) => Option.some(gameOf(game)),
  collectedAtOf: (game: PlayedGame, fetchedAt: number): number =>
    epochOr(fetchedAt)(game.firstPlayedDateTime),
  lastPlayedAtOf: (game: PlayedGame, fetchedAt: number) =>
    Option.some(epochOr(fetchedAt)(game.lastPlayedDateTime)),
});
