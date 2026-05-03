import { pgTable, text, timestamp, boolean, integer, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  email: varchar({ length: 255 }).notNull().unique(),
  nickname: varchar({ length: 100 }).notNull(),
  password: text().notNull(),
  role: varchar({ length: 20 }).notNull().default("user"), // "user" or "developer"
  isVerified: boolean().notNull().default(false),
  verificationCode: varchar({ length: 4 }),
  verificationCodeExpires: timestamp(),
  createdAt: timestamp().notNull().defaultNow(),
});

export const notes = pgTable("notes", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer().notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar({ length: 255 }).notNull(),
  content: text().notNull().default(""),
  color: varchar({ length: 7 }).notNull().default("#8b5cf6"),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});
