import { Array as Arr, Option, String as Str, pipe } from "effect";

import { nonBlank } from "#/providers/non-blank";

/** @hime5 web.providers.export-cell.quote */
const QUOTE = '"';
/** @hime5 web.providers.export-cell.start */
const START = 0;
/** @hime5 web.providers.export-cell.missing-values */
const MISSING_VALUES = ["not available", "not applicable", "null", "none"] as const;

const stripWrappingQuotes = (text: string): string => {
  let start = START;
  let end = text.length;
  while (start < end && text[start] === QUOTE) {
    start += QUOTE.length;
  }
  while (end > start && text[end - QUOTE.length] === QUOTE) {
    end -= QUOTE.length;
  }
  return Str.slice(start, end)(text);
};

export const cellOf = (text: string | undefined): Option.Option<string> =>
  pipe(
    Option.fromUndefinedOr(text),
    Option.map(stripWrappingQuotes),
    Option.flatMap(nonBlank),
    Option.filter((value) =>
      pipe(
        MISSING_VALUES,
        Arr.every((missing) => missing !== Str.toLowerCase(value)),
      ),
    ),
  );
