import {
  SECURITY_HEADERS,
  WEB_ANALYTICS_REPORT_ORIGIN,
  WEB_ANALYTICS_SCRIPT_ORIGIN,
} from "@r_masseater/masseater-utils/security-headers";
import { Array as Arr, pipe } from "effect";

/** @hime5 security-headers.index.policy-sources */
export type PolicySources = Readonly<{
  script: readonly string[];
  style: readonly string[];
  connect?: readonly string[];
  frame?: readonly string[];
}>;

export const contentSecurityPolicy = ({
  script,
  style,
  connect = [],
  frame = [],
}: PolicySources): string =>
  pipe(
    [
      "default-src 'self'",
      pipe(["script-src 'self'", WEB_ANALYTICS_SCRIPT_ORIGIN, ...script], Arr.join(" ")),
      pipe(["style-src 'self'", ...style], Arr.join(" ")),
      "img-src 'self' data:",
      pipe(["connect-src 'self'", WEB_ANALYTICS_REPORT_ORIGIN, ...connect], Arr.join(" ")),
      pipe(["frame-src 'self'", ...frame], Arr.join(" ")),
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ],
    Arr.join("; "),
  );

/** @hime5 security-headers.index.static-page-headers */
export const STATIC_PAGE_HEADERS = {
  ...SECURITY_HEADERS,
  "Content-Security-Policy": contentSecurityPolicy({ script: [], style: [] }),
} as const;
