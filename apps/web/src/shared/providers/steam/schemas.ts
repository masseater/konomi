import { Schema } from "effect";

/** @hime5 web.providers.steam.schemas.game */
const Game = Schema.Struct({
  appid: Schema.Int,
  name: Schema.String.pipe(Schema.NullOr, Schema.optional),
  playtime_forever: Schema.Int.pipe(Schema.NullOr, Schema.optional),
  rtime_last_played: Schema.Int.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.steam.schemas.games */
const Games = Game.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.steam.schemas.owned-games */
export const OwnedGames = Schema.Struct({ response: Schema.Struct({ games: Games }) });

export type SteamGame = typeof Game.Type;
