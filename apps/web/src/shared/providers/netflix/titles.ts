import { Option } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import { nonBlank, textOr } from "#/shared/providers/non-blank";
import { splitTitleSubjectOf } from "#/shared/providers/title-subject";

import { WEB } from "./api.ts";

/** @hime5 web.providers.netflix.titles.separator */
const SEPARATOR = ": ";
/** @hime5 web.providers.netflix.titles.episode-parts */
const EPISODE_PARTS = 3;

const searchUrlOf = (query: string): string => `${WEB}/search?q=${encodeURIComponent(query)}`;

export const netflixSubjectOf = splitTitleSubjectOf({
  provider: PROVIDER_ID.netflix,
  separator: SEPARATOR,
  isSeries: (parts) => parts.length >= EPISODE_PARTS,
  searchUrlOf,
});

export const textOf = textOr("");

export const isBlank = (text: string | undefined): boolean => Option.isNone(nonBlank(text));
