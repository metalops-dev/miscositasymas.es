import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "works" ADD COLUMN "meta_title" varchar;
  ALTER TABLE "works" ADD COLUMN "meta_image_id" integer;
  ALTER TABLE "works" ADD COLUMN "meta_description" varchar;
  ALTER TABLE "works" ADD COLUMN "generate_slug" boolean DEFAULT true;
  ALTER TABLE "_works_v" ADD COLUMN "version_meta_title" varchar;
  ALTER TABLE "_works_v" ADD COLUMN "version_meta_image_id" integer;
  ALTER TABLE "_works_v" ADD COLUMN "version_meta_description" varchar;
  ALTER TABLE "_works_v" ADD COLUMN "version_generate_slug" boolean DEFAULT true;
  ALTER TABLE "works" ADD CONSTRAINT "works_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_works_v" ADD CONSTRAINT "_works_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "works_meta_meta_image_idx" ON "works" USING btree ("meta_image_id");
  CREATE INDEX "_works_v_version_meta_version_meta_image_idx" ON "_works_v" USING btree ("version_meta_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "works" DROP CONSTRAINT "works_meta_image_id_media_id_fk";

  ALTER TABLE "_works_v" DROP CONSTRAINT "_works_v_version_meta_image_id_media_id_fk";

  DROP INDEX "works_meta_meta_image_idx";
  DROP INDEX "_works_v_version_meta_version_meta_image_idx";
  ALTER TABLE "works" DROP COLUMN "meta_title";
  ALTER TABLE "works" DROP COLUMN "meta_image_id";
  ALTER TABLE "works" DROP COLUMN "meta_description";
  ALTER TABLE "works" DROP COLUMN "generate_slug";
  ALTER TABLE "_works_v" DROP COLUMN "version_meta_title";
  ALTER TABLE "_works_v" DROP COLUMN "version_meta_image_id";
  ALTER TABLE "_works_v" DROP COLUMN "version_meta_description";
  ALTER TABLE "_works_v" DROP COLUMN "version_generate_slug";`)
}
