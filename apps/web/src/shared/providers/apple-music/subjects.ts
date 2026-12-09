import { Array as Arr, Option, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom } from "#/shared/providers/creator-input";
import { durationOf, publishedOf, subjectTypeOf } from "#/shared/providers/subject-fields";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import { WEB_ORIGIN } from "./api.ts";
import type { AppleSong } from "./schemas.ts";

/** @hime5 web.providers.apple-music.subjects.full-date-length */
const FULL_DATE_LENGTH = 10;
/** @hime5 web.providers.apple-music.subjects.generic-genres */
const GENERIC_GENRES: ReadonlySet<string> = new Set(["Music", "ミュージック"]);

/** @hime5 web.providers.apple-music.subjects.song */
export type Song = Readonly<{ song: AppleSong; storefront: string }>;

const artistOf: (artist: Readonly<{ name: string; storefront: string }>) => CreatorInput =
  creatorFrom({ provider: PROVIDER_ID.appleMusic })({
    externalId: ({ name }) => `artist:${name}`,
    title: ({ name }) => name,
    url: ({ name, storefront }) =>
      `${WEB_ORIGIN}/${storefront}/search?term=${encodeURIComponent(name)}`,
  });

const typeOf = subjectTypeOf(
  { "music-videos": "video", "library-music-videos": "video" },
  SUBJECT_TYPE.track,
);

export const catalogIdOf = (song: AppleSong): string =>
  pipe(
    Option.fromNullishOr(song.attributes),
    Option.flatMap(({ playParams }) => Option.fromNullishOr(playParams)),
    Option.flatMap(({ catalogId }) => Option.fromNullishOr(catalogId)),
    Option.getOrElse(() => song.id),
  );

type Attributes = NonNullable<AppleSong["attributes"]>;

const subjectOf = ({
  song,
  storefront,
  attributes,
}: Song & Readonly<{ attributes: Attributes }>): SubjectInput => {
  const externalId = catalogIdOf(song);
  const published = publishedOf(
    pipe(
      Option.fromNullishOr(attributes.releaseDate),
      Option.filter((text) => text.length === FULL_DATE_LENGTH),
    ),
  );
  const credits = pipe(
    Option.fromNullishOr(attributes.artistName),
    Option.map((name) => artistOf({ name, storefront })),
    Option.toArray,
  );
  return subjectIn(PROVIDER_ID.appleMusic)({
    externalId,
    type: typeOf(song.type),
    title: attributes.name,
    url: pipe(
      Option.fromNullishOr(attributes.url),
      Option.getOrElse(() => `${WEB_ORIGIN}/${storefront}/song/${externalId}`),
    ),
    ...durationOf(Option.fromNullishOr(attributes.durationInMillis), "millis"),
    ...published,
    credits,
    tags: pipe(
      orEmpty(attributes.genreNames),
      Arr.filter((genre) => !GENERIC_GENRES.has(genre)),
    ),
  });
};

export const songOf = ({ song, storefront }: Song): Option.Option<SubjectInput> =>
  pipe(
    Option.fromNullishOr(song.attributes),
    Option.map((attributes) => subjectOf({ song, storefront, attributes })),
  );
