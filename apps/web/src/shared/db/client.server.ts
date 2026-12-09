import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";

import { authRelations } from "./generated/auth.table.ts";

/** @hime5 web.db.client.db */
export const db = drizzle(env.DB, { relations: authRelations });
