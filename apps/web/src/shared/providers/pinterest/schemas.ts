import { Schema } from "effect";

/** @hime5 web.providers.pinterest.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.pinterest.schemas.pin */
const Pin = Schema.Struct({
  id: Schema.String,
  title: OptionalText,
  description: OptionalText,
  link: OptionalText,
  created_at: OptionalText,
});

/** @hime5 web.providers.pinterest.schemas.pins */
export const Pins = Schema.Struct({ items: Schema.Array(Pin), bookmark: OptionalText });

export type PinterestPin = typeof Pin.Type;
