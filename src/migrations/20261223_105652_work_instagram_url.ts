import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "works" ADD COLUMN "instagram_url" varchar;
  ALTER TABLE "_works_v" ADD COLUMN "version_instagram_url" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "works" DROP COLUMN "instagram_url";
  ALTER TABLE "_works_v" DROP COLUMN "version_instagram_url";`)
}
