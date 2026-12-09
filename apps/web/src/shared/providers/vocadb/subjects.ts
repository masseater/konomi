import { Array as Arr, Option, pipe, Function as Fn } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, linkedBy } from "#/shared/providers/creator-input";
import { datedObservationsOf } from "#/shared/providers/observe";
import { durationOf, publishedOf } from "#/shared/providers/subject-fields";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { VocaDbCredit, VocaDbRated } from "./schemas.ts";

const artistOf = creatorFrom({ provider: PROVIDER_ID.vocadb })(
  linkedBy({ idPrefix: "artist:", urlBase: `${WEB}/Ar/` }),
);

/** @hime5 web.providers.vocadb.subjects.rating-label */
const RATING_LABEL: Readonly<Record<string, string>> = { Favorite: "お気に入り", Like: "好き" };

const creditOf = ({ artist }: VocaDbCredit): Option.Option<CreatorInput> =>
  pipe(Option.fromNullishOr(artist), Option.map(artistOf));

const songOf = ({ song }: VocaDbRated): SubjectInput =>
  subjectIn(PROVIDER_ID.vocadb)({
    externalId: `song:${song.id}`,
    type: SUBJECT_TYPE.track,
    title: song.name,
    url: `${WEB}/S/${song.id}`,
    ...durationOf(Option.fromNullishOr(song.lengthSeconds), "seconds"),
    ...publishedOf(Option.fromNullishOr(song.publishDate)),
    credits: pipe(orEmpty(song.artists), Arr.map(creditOf), Arr.getSomes),
    tags: Option.toArray(Option.fromNullishOr(song.songType)),
  });

export const ratedObservationsOf = datedObservationsOf({
  kind: SIGNAL_KIND.endorsed,
  subjectOf: Fn.flow(songOf, Option.some),
  occurredAtOf: ({ date }: VocaDbRated) => date,
  contextOf: ({ rating }) => Option.fromUndefinedOr(RATING_LABEL[rating]),
});
