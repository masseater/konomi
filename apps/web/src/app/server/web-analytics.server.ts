import { beaconHtml } from "@r_masseater/masseater-utils/ui/web-analytics";
import { env } from "cloudflare:workers";
import { Option, String as Str, pipe } from "effect";

const injectBeacon = (response: Response): Response =>
  new HTMLRewriter()
    .on("head", {
      element: (head) => {
        head.append(beaconHtml(env.CF_BEACON_TOKEN), { html: true });
      },
    })
    .transform(response);

export const withWebAnalytics = (response: Response): Response =>
  pipe(
    Option.fromNullishOr(response.headers.get("Content-Type")),
    Option.filter(Str.startsWith("text/html")),
    Option.match({ onNone: () => response, onSome: () => injectBeacon(response) }),
  );
