/** @hime5 web.providers.kindle.api.store */
export const STORE = "https://www.amazon.co.jp/dp";
/** @hime5 web.providers.kindle.api.library-column */
export const LIBRARY_COLUMN = {
  asin: "ASIN",
  title: "Product Name",
  resourceType: "Resource Type",
  ownership: "Ownership Type",
  acquiredAt: "Relationship Creation Date",
  series: "Series Title",
} as const;
/** @hime5 web.providers.kindle.api.session-column */
export const SESSION_COLUMN = {
  asin: "ASIN",
  title: "product_name",
  startedAt: "start_time",
  readMs: "total_reading_milliseconds",
} as const;
/** @hime5 web.providers.kindle.api.owned-item */
export const OWNED_ITEM = { resourceType: "ITEM", ownership: "Item Owner" } as const;
/** @hime5 web.providers.kindle.api.min-read-ms */
export const MIN_READ_MS = 60_000;
