import { sql } from "drizzle-orm";
import {
  boolean, check, doublePrecision, index, integer, pgSchema, pgTable,
  text, timestamp, uuid,
} from "drizzle-orm/pg-core";

const authUsers = pgSchema("auth").table("users", {
  id: uuid("id").primaryKey(),
});

const timestamps = () => ({
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const projects = pgTable("erd_projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => authUsers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  ...timestamps(),
}, table => [index("idx_projects_user_id").on(table.userId)]);

export const tables = pgTable("erd_tables", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("var(--chart-1)"),
  positionX: doublePrecision("position_x").notNull().default(0),
  positionY: doublePrecision("position_y").notNull().default(0),
  ...timestamps(),
}, table => [index("idx_erd_tables_project_id").on(table.projectId)]);

export const columns = pgTable("erd_columns", {
  id: uuid("id").defaultRandom().primaryKey(),
  tableId: uuid("table_id").notNull().references(() => tables.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(),
  nullable: boolean("nullable").notNull().default(true),
  isPrimary: boolean("is_primary").notNull().default(false),
  isUnique: boolean("is_unique").notNull().default(false),
  defaultValue: text("default_value"),
  order: integer("order").notNull().default(0),
  ...timestamps(),
}, table => [index("idx_erd_columns_table_id").on(table.tableId)]);

export const relationships = pgTable("erd_relationships", {
  id: uuid("id").defaultRandom().primaryKey(),
  sourceTableId: uuid("source_table_id").notNull().references(() => tables.id, { onDelete: "cascade" }),
  targetTableId: uuid("target_table_id").notNull().references(() => tables.id, { onDelete: "cascade" }),
  sourceColumnId: uuid("source_column_id").notNull().references(() => columns.id, { onDelete: "cascade" }),
  targetColumnId: uuid("target_column_id").notNull().references(() => columns.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  label: text("label"),
  ...timestamps(),
}, table => [
  index("idx_erd_relationships_source_table_id").on(table.sourceTableId),
  index("idx_erd_relationships_target_table_id").on(table.targetTableId),
  check("erd_relationships_type_check", sql`${table.type} in ('one-to-one', 'one-to-many', 'many-to-one', 'many-to-many')`),
]);
