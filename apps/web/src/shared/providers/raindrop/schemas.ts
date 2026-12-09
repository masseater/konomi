import { Schema } from "effect";

/** @hime5 web.providers.raindrop.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.raindrop.schemas.tags */
const Tags = Schema.String.pipe(Schema.Array, Schema.NullOr, Schema.optional);

/** @hime5 web.providers.raindrop.schemas.raindrop */
const Raindrop = Schema.Struct({
  _id: Schema.Int,
  title: OptionalText,
  link: Schema.String,
  created: OptionalText,
  domain: OptionalText,
  tags: Tags,
});

/** @hime5 web.providers.raindrop.schemas.raindrops */
export const Raindrops = Schema.Struct({ items: Schema.Array(Raindrop) });

export type RaindropItem = typeof Raindrop.Type;
