import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

import type { Statement } from "./statement.ts";

/** @hime5 web.serve-mcp.model.taste-note */
export const tasteNote = sqliteTable(
  "taste_note",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    statements: text({ mode: "json" }).$type<readonly Statement[]>().notNull(),
    coversUntilMs: integer().notNull(),
    createdAtMs: integer().notNull(),
  },
  (table) => [index("taste_note_created_at").on(table.createdAtMs)],
);
