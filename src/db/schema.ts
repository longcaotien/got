import {
  pgTable,
  text,
  boolean,
  timestamp,
  primaryKey,
} from "drizzle-orm/pg-core";
export const progress = pgTable(
  "progress",
  {
    session: text().notNull(),
    question: text().notNull(),
    saved: boolean().default(false).notNull(),
    correct: boolean(),
    updated: timestamp(),
  },
  (t) => [primaryKey({ columns: [t.session, t.question] })],
);
