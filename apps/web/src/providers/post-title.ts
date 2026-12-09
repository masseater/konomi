import { Option, String as Str, pipe } from "effect";

/** @hime5 web.providers.post-title.title-length */
const TITLE_LENGTH = 120;
/** @hime5 web.providers.post-title.title-start */
const TITLE_START = 0;
/** @hime5 web.providers.post-title.tag */
const TAG = /<[^>]*>/gu;
/** @hime5 web.providers.post-title.spaces */
const SPACES = /\s+/gu;

export const postTitleOf = ({
  text,
  fallback,
}: Readonly<{ text: Option.Option<string>; fallback: string }>): string =>
  pipe(
    text,
    Option.map(Str.trim),
    Option.map(Str.slice(TITLE_START, TITLE_LENGTH)),
    Option.filter(Str.isNonEmpty),
    Option.getOrElse(() => fallback),
  );

export const plainTextOf = (html: string): string =>
  pipe(html, Str.replaceAll(TAG, " "), Str.replaceAll(SPACES, " "), Str.trim);
