import { D1, Vectorize, Website, Workers, providers, state } from "@alchemy.run/cloudflare";
import type { InferEnv } from "@alchemy.run/cloudflare";
import { SECURITY_HEADERS, assetHeaders } from "@r_masseater/masseater-utils/security-headers";
import { withWorkersTracing } from "@r_masseater/masseater-utils/workers-tracing/alchemy";
import { RemovalPolicy, Stack, makeRandom } from "alchemy";
import { Config, Effect, Hash, Schema } from "effect";
import { STATIC_PAGE_HEADERS } from "security-headers";

import { APP_NAME, requireAppPrefix } from "./alchemy.app-name.ts";
import { EMBEDDING_DIMENSIONS } from "./src/shared/config/embedding.ts";

/** @hime5 web.alchemy-run.api-rate-limit */
const API_RATE_LIMIT = Workers.RateLimit("API_RATE_LIMIT", {
  namespaceId: Math.abs(Hash.string(APP_NAME)),
  simple: { limit: 100, period: 60 },
});

/** @hime5 web.alchemy-run.cf-beacon-token */
const CF_BEACON_TOKEN = "47d660a773db4bb7a9b283aaf8f080ff";

/** @hime5 web.alchemy-run.japan-database-hint */
const JAPAN_DATABASE_HINT = "apac";

/** @hime5 web.alchemy-run.ingest-schedule */
const INGEST_SCHEDULE = "17 * * * *";

/** @hime5 web.alchemy-run.default-domain */
const DEFAULT_DOMAIN = "konomi.masseater.dev";

/** @hime5 web.alchemy-run.web */
const web = Effect.gen(function* web() {
  const DB = yield* D1.Database("DBJapan", {
    migrations: "./drizzle",
    primaryLocationHint: JAPAN_DATABASE_HINT,
  }).pipe(RemovalPolicy.protect());
  const SUBJECT_VECTORS = yield* Vectorize.Index("SubjectVectors", {
    dimensions: EMBEDDING_DIMENSIONS,
    metric: "cosine",
  });
  const BETTER_AUTH_SECRET = yield* makeRandom("BetterAuthSecret");
  const CREDENTIAL_KEY = yield* makeRandom("CredentialKey");
  const domain = yield* Config.schema(Schema.NonEmptyString, "KONOMI_DOMAIN").pipe(
    Config.withDefault(DEFAULT_DOMAIN),
  );
  return yield* Website.Vite("Web", {
    domain,
    main: "src/app/server/render-and-sync.server.ts",
    crons: [INGEST_SCHEDULE],
    logpush: true,
    limits: { cpuMs: 1000 },
    env: {
      AI: Workers.AI(),
      API_RATE_LIMIT,
      BETTER_AUTH_SECRET,
      CF_BEACON_TOKEN,
      CREDENTIAL_KEY,
      DB,
      SITE_ORIGIN: `https://${domain}`,
      SUBJECT_VECTORS,
    },
    viteEnvironments: { entry: "ssr", children: ["rsc"] },
    assets: { headers: assetHeaders({ page: SECURITY_HEADERS }) },
  });
});

/** @hime5 web.alchemy-run.landing-page */
const landingPage = Website.StaticSite("LandingPage", {
  cwd: "../lp",
  env: { VITE_CF_BEACON_TOKEN: CF_BEACON_TOKEN },
  command: "vp build",
  outdir: "dist/client",
  logpush: true,
  assets: { headers: assetHeaders({ page: STATIC_PAGE_HEADERS }) },
  dev: { command: "vp dev" },
});

export type WebEnv = InferEnv<typeof web>;

export default Stack(
  APP_NAME,
  {
    providers: withWorkersTracing({ destinations: ["masseater-dev-traces"] })(providers()),
    state: state(),
  },
  Effect.gen(function* stack() {
    const { url } = yield* web;
    const { url: landingPageUrl } = yield* landingPage;
    yield* requireAppPrefix;
    return { url, landingPageUrl };
  }),
);
