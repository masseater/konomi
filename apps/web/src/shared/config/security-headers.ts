import { contentSecurityPolicy } from "security-headers";

/** @hime5 web.config.security-headers.document-cache-control */
export const DOCUMENT_CACHE_CONTROL = "no-cache, no-store, must-revalidate";

/** @hime5 web.config.security-headers.apple-music-connect-path */
export const APPLE_MUSIC_CONNECT_PATH = "/connect/apple-music";

/** @hime5 web.config.security-headers.apple-origins */
const APPLE_ORIGINS = ["https://*.apple.com"] as const;

export const noncePolicy = (nonce: string): string =>
  contentSecurityPolicy({ script: [`'nonce-${nonce}'`], style: [`'nonce-${nonce}'`] });

export const appleMusicPolicy = (nonce: string): string =>
  contentSecurityPolicy({
    script: [`'nonce-${nonce}'`, "https://js-cdn.music.apple.com"],
    style: [`'nonce-${nonce}'`],
    connect: APPLE_ORIGINS,
    frame: APPLE_ORIGINS,
  });

/** @hime5 web.config.security-headers.apple-music-connect-headers */
export const APPLE_MUSIC_CONNECT_HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Cross-Origin-Embedder-Policy": "unsafe-none",
} as const;
