import { Schema } from "effect";

/** @hime5 web.providers.github.schemas.topics */
const Topics = Schema.String.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.github.schemas.repository */
const Repository = Schema.Struct({
  id: Schema.Int,
  full_name: Schema.String,
  html_url: Schema.String,
  language: Schema.String.pipe(Schema.NullOr, Schema.optional),
  topics: Topics,
  owner: Schema.Struct({ login: Schema.String, id: Schema.Int, html_url: Schema.String }),
});

/** @hime5 web.providers.github.schemas.star */
const Star = Schema.Struct({ starred_at: Schema.String, repo: Repository });

/** @hime5 web.providers.github.schemas.stars */
export const Stars = Schema.Array(Star);

/** @hime5 web.providers.github.schemas.account */
const Account = Schema.Struct({ login: Schema.String, id: Schema.Int, html_url: Schema.String });

/** @hime5 web.providers.github.schemas.accounts */
export const Accounts = Schema.Array(Account);

export type GitHubStar = typeof Star.Type;

export type GitHubAccount = typeof Account.Type;
