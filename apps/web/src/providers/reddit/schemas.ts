import { Schema } from "effect";

/** @hime5 web.providers.reddit.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.reddit.schemas.optional-seconds */
const OptionalSeconds = Schema.Finite.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.reddit.schemas.thing */
const Thing = Schema.Struct({
  kind: Schema.String,
  data: Schema.Struct({
    name: Schema.String,
    permalink: OptionalText,
    title: OptionalText,
    link_title: OptionalText,
    body: OptionalText,
    subreddit: OptionalText,
    author: OptionalText,
    created_utc: OptionalSeconds,
  }),
});

/** @hime5 web.providers.reddit.schemas.listing */
export const Listing = Schema.Struct({
  data: Schema.Struct({ after: OptionalText, children: Schema.Array(Thing) }),
});

/** @hime5 web.providers.reddit.schemas.me */
export const Me = Schema.Struct({ name: Schema.String });

export type RedditThing = typeof Thing.Type;
