import { Array as Arr, Option, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom } from "#/shared/providers/creator-input";
import { subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import type { LastfmTrack } from "./schemas.ts";

/** @hime5 web.providers.lastfm.subjects.origin */
const ORIGIN = "https://www.last.fm";

const artistUrlOf = ({ name, url }: LastfmTrack["artist"]): string =>
  pipe(
    Option.fromNullishOr(url),
    Option.getOrElse(() => `${ORIGIN}/music/${encodeURIComponent(name)}`),
  );

const artistOf: (artist: LastfmTrack["artist"]) => CreatorInput = creatorFrom({
  provider: PROVIDER_ID.lastfm,
})({
  externalId: artistUrlOf,
  title: ({ name }) => name,
  url: artistUrlOf,
});

export const trackOf = (track: LastfmTrack): SubjectInput =>
  subjectIn(PROVIDER_ID.lastfm)({
    externalId: track.url,
    type: SUBJECT_TYPE.track,
    title: track.name,
    url: track.url,
    credits: [artistOf(track.artist)],
  });

export const tracksOf = (tracks: LastfmTrack | readonly LastfmTrack[]): readonly LastfmTrack[] =>
  Arr.ensure(tracks);
