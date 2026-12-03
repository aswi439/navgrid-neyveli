import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Houses table - stores all house locations with GPS coordinates
 */
export const houses = mysqlTable("houses", {
  id: int("id").autoincrement().primaryKey(),
  block: varchar("block", { length: 10 }).notNull(),
  street: varchar("street", { length: 100 }).notNull(),
  type: varchar("type", { length: 10 }).notNull(),
  door: varchar("door", { length: 10 }).notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  accuracy: decimal("accuracy", { precision: 8, scale: 2 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type House = typeof houses.$inferSelect;
export type InsertHouse = typeof houses.$inferInsert;

/**
 * Blocks table - metadata about blocks in Neyveli Township
 */
export const blocks = mysqlTable("blocks", {
  id: int("id").autoincrement().primaryKey(),
  blockNumber: varchar("blockNumber", { length: 10 }).notNull().unique(),
  blockName: varchar("blockName", { length: 100 }),
  hasData: int("hasData").default(0).notNull(), // 1 if block has house data, 0 otherwise
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Block = typeof blocks.$inferSelect;
export type InsertBlock = typeof blocks.$inferInsert;

/**
 * Streets table - stores street information per block
 */
export const streets = mysqlTable("streets", {
  id: int("id").autoincrement().primaryKey(),
  blockNumber: varchar("blockNumber", { length: 10 }).notNull(),
  streetName: varchar("streetName", { length: 100 }).notNull(),
  streetCode: varchar("streetCode", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Street = typeof streets.$inferSelect;
export type InsertStreet = typeof streets.$inferInsert;

/**
 * House types table - stores available house types per street
 */
export const houseTypes = mysqlTable("houseTypes", {
  id: int("id").autoincrement().primaryKey(),
  blockNumber: varchar("blockNumber", { length: 10 }).notNull(),
  streetName: varchar("streetName", { length: 100 }).notNull(),
  type: varchar("type", { length: 10 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HouseType = typeof houseTypes.$inferSelect;
export type InsertHouseType = typeof houseTypes.$inferInsert;