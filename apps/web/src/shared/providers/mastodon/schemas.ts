import { Schema } from "effect";

/** @hime5 web.providers.mastodon.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.mastodon.schemas.account */
const Account = Schema.Struct({
  id: Schema.String,
  acct: Schema.String,
  url: Schema.String,
  display_name: OptionalText,
});

/** @hime5 web.providers.mastodon.schemas.tag */
const Tag = Schema.Struct({ name: Schema.String });

/** @hime5 web.providers.mastodon.schemas.tags */
const Tags = Tag.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.mastodon.schemas.status */
const Status = Schema.Struct({
  id: Schema.String,
  uri: Schema.String,
  url: OptionalText,
  created_at: OptionalText,
  content: OptionalText,
  account: Account,
  tags: Tags,
});

/** @hime5 web.providers.mastodon.schemas.statuses */
export const Statuses = Schema.Array(Status);

/** @hime5 web.providers.mastodon.schemas.accounts */
export const Accounts = Schema.Array(Account);

/** @hime5 web.providers.mastodon.schemas.verified */
export const Verified = Schema.Struct({ id: Schema.String });

export type MastodonAccount = typeof Account.Type;

export type MastodonStatus = typeof Status.Type;
