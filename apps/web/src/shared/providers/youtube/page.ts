import { Option } from "effect";

/** @hime5 web.providers.youtube.page.token-next */
export const TOKEN_NEXT = {
  cursor: "pageToken",
  cursorOf: ({
    nextPageToken,
  }: Readonly<{ nextPageToken?: string | null | undefined }>): Option.Option<string> =>
    Option.fromNullishOr(nextPageToken),
};
