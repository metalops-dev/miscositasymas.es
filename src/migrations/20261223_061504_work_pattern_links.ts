import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "works_pattern_links" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "url" varchar,
    "source" varchar,
    "description" varchar
  );

  CREATE TABLE "_works_v_version_pattern_links" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "url" varchar,
    "source" varchar,
    "description" varchar,
    "_uuid" varchar
  );

  ALTER TABLE "works_pattern_links" ADD CONSTRAINT "works_pattern_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."works"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_works_v_version_pattern_links" ADD CONSTRAINT "_works_v_version_pattern_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_works_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "works_pattern_links_order_idx" ON "works_pattern_links" USING btree ("_order");
  CREATE INDEX "works_pattern_links_parent_id_idx" ON "works_pattern_links" USING btree ("_parent_id");
  CREATE INDEX "_works_v_version_pattern_links_order_idx" ON "_works_v_version_pattern_links" USING btree ("_order");
  CREATE INDEX "_works_v_version_pattern_links_parent_id_idx" ON "_works_v_version_pattern_links" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "works_pattern_links" CASCADE;
  DROP TABLE "_works_v_version_pattern_links" CASCADE;`)
}
