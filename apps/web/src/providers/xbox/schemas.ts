import { Schema } from "effect";

/** @hime5 web.providers.xbox.schemas.optional-text */
const OptionalText = Schema.optional(Schema.String);

/** @hime5 web.providers.xbox.schemas.history */
const History = Schema.Struct({ lastTimePlayed: OptionalText });

/** @hime5 web.providers.xbox.schemas.title */
const Title = Schema.Struct({
  titleId: Schema.String,
  name: Schema.String,
  type: OptionalText,
  titleHistory: Schema.optional(History),
});

/** @hime5 web.providers.xbox.schemas.person */
const Person = Schema.Struct({ xuid: Schema.String, gamertag: Schema.String });

/** @hime5 web.providers.xbox.schemas.titles */
const Titles = Title.pipe(Schema.Array, Schema.optional);
/** @hime5 web.providers.xbox.schemas.people */
const People = Person.pipe(Schema.Array, Schema.optional);

/** @hime5 web.providers.xbox.schemas.titles-response */
export const TitlesResponse = Schema.Struct({ content: Schema.Struct({ titles: Titles }) });

/** @hime5 web.providers.xbox.schemas.friends-response */
export const FriendsResponse = Schema.Struct({ content: Schema.Struct({ people: People }) });

export type XboxTitle = typeof Title.Type;
export type XboxPerson = typeof Person.Type;
