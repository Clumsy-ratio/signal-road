import { integer, sqliteTable, text, primaryKey, index } from 'drizzle-orm/sqlite-core'

export const clears = sqliteTable('clears', {
  owner: text('owner').notNull(),
  division: integer('division').notNull(),
  alias: text('alias').notNull(),
  stars: integer('stars').notNull(),
  checks: integer('checks').notNull(),
  days: integer('days').notNull(),
  ending: integer('ending').notNull(),
  stamp: integer('stamp').notNull()
}, t=>[
  primaryKey({columns:[t.owner,t.division]}),
  index('best').on(t.division,t.stars,t.checks,t.days,t.stamp)
])

export const budgets = sqliteTable('budgets',{
  bucket: text('bucket').primaryKey(),
  hits: integer('hits').notNull(),
  until: integer('until').notNull()
}, t=>[index('expiry').on(t.until)])
