/** @hime5 web.providers.openlibrary.api.web */
export const WEB = "https://openlibrary.org";
/** @hime5 web.providers.openlibrary.api.field */
export const FIELD = { user: "user" } as const;
/** @hime5 web.providers.openlibrary.api.headers */
export const HEADERS = {
  "User-Agent": "konomi (self-hosted; https://github.com/masseater/konomi)",
} as const;
/** @hime5 web.providers.openlibrary.api.shelves */
export const SHELVES = [
  { shelf: "already-read", kind: "consumed", context: "読んだ" },
  { shelf: "currently-reading", kind: "collected", context: "読んでいる" },
  { shelf: "want-to-read", kind: "collected", context: "読みたい" },
] as const;
