import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_posts_related_posts_mode" AS ENUM('manual', 'automatic');
  CREATE TYPE "public"."enum__posts_v_version_related_posts_mode" AS ENUM('manual', 'automatic');
  CREATE TYPE "public"."enum_works_related_works_mode" AS ENUM('manual', 'automatic');
  CREATE TYPE "public"."enum__works_v_version_related_works_mode" AS ENUM('manual', 'automatic');
  ALTER TABLE "posts" ADD COLUMN "related_posts_mode" "enum_posts_related_posts_mode" DEFAULT 'manual';
  ALTER TABLE "_posts_v" ADD COLUMN "version_related_posts_mode" "enum__posts_v_version_related_posts_mode" DEFAULT 'manual';
  ALTER TABLE "works" ADD COLUMN "related_works_mode" "enum_works_related_works_mode" DEFAULT 'manual';
  ALTER TABLE "works_rels" ADD COLUMN "works_id" integer;
  ALTER TABLE "_works_v" ADD COLUMN "version_related_works_mode" "enum__works_v_version_related_works_mode" DEFAULT 'manual';
  ALTER TABLE "_works_v_rels" ADD COLUMN "works_id" integer;
  ALTER TABLE "works_rels" ADD CONSTRAINT "works_rels_works_fk" FOREIGN KEY ("works_id") REFERENCES "public"."works"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_works_v_rels" ADD CONSTRAINT "_works_v_rels_works_fk" FOREIGN KEY ("works_id") REFERENCES "public"."works"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "works_rels_works_id_idx" ON "works_rels" USING btree ("works_id");
  CREATE INDEX "_works_v_rels_works_id_idx" ON "_works_v_rels" USING btree ("works_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "works_rels" DROP CONSTRAINT "works_rels_works_fk";

  ALTER TABLE "_works_v_rels" DROP CONSTRAINT "_works_v_rels_works_fk";

  DROP INDEX "works_rels_works_id_idx";
  DROP INDEX "_works_v_rels_works_id_idx";
  ALTER TABLE "posts" DROP COLUMN "related_posts_mode";
  ALTER TABLE "_posts_v" DROP COLUMN "version_related_posts_mode";
  ALTER TABLE "works" DROP COLUMN "related_works_mode";
  ALTER TABLE "works_rels" DROP COLUMN "works_id";
  ALTER TABLE "_works_v" DROP COLUMN "version_related_works_mode";
  ALTER TABLE "_works_v_rels" DROP COLUMN "works_id";
  DROP TYPE "public"."enum_posts_related_posts_mode";
  DROP TYPE "public"."enum__posts_v_version_related_posts_mode";
  DROP TYPE "public"."enum_works_related_works_mode";
  DROP TYPE "public"."enum__works_v_version_related_works_mode";`)
}
