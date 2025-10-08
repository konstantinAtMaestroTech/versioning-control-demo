// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import { relations, sql } from "drizzle-orm";
import { index, pgTableCreator } from "drizzle-orm/pg-core";
import { v4 } from "uuid";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator(
  (name) => `versioning-control-demo_${name}`,
);

export const projects = createTable(
  "projects",
  (d) => ({
    id: d.uuid().primaryKey().$defaultFn(() => v4()),
    name: d.varchar({ length: 256 }),
    createdAt: d
      .timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
  })
)

export const projectRelations = relations(projects, ({many}) => ({
  commits: many(commits)
}))

// we can imagine multiple models per project but for now let's use a simplification and
// assume that we have one model per project and every new file is just a new version of 
// the model

export const commits = createTable(
  'commits',
  (d) => ({
    id: d.uuid().primaryKey().$defaultFn(() => v4()),
    fileName: d.varchar({ length: 256 }),
    createdAt: d
      .timestamp({ withTimezone: true })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    urn: d.varchar("urn", {length: 256}).notNull(),
    updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
    projectId: d.uuid()
  })
)

export const commitsRelations = relations(commits, ({one}) => ({
  project: one(projects, {
    fields: [commits.projectId],
    references: [projects.id]
  })
}))
