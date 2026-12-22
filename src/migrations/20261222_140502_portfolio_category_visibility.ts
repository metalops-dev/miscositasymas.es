import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categories" ADD COLUMN "show_in_portfolio_filter" boolean DEFAULT true;
   UPDATE "categories" SET "show_in_portfolio_filter" = false WHERE "slug" IN ('sin-categoria', 'uncategorized');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categories" DROP COLUMN "show_in_portfolio_filter";`)
}
