import { Effect, Option } from "effect";

import { bearerOf, requireField } from "#/shared/providers/credential-field";
import { instanceOriginOf } from "#/shared/providers/instance-origin";
import { pulledListings } from "#/shared/providers/listing.server";
import { pullOf } from "#/shared/providers/pull-of.server";

import { FIELD } from "./api.ts";
import { call, listingsOf } from "./listings.server.ts";
import { Me } from "./schemas.ts";

export const pullMisskey = pullOf({
  provider: "misskey",
  cursor: "kept",
  observe: ({ credential, pages, fetchedAt }) =>
    Effect.gen(function* misskey() {
      const origin = yield* instanceOriginOf(FIELD.instance)(credential);
      const token = yield* requireField(credential, FIELD.accessToken);
      const headers = bearerOf(token);
      const { id } = yield* call(origin, "i", Option.none())({ headers, schema: Me });
      const listings = pulledListings(listingsOf(origin, id));
      return yield* listings({ headers, pages, fetchedAt });
    }),
});
