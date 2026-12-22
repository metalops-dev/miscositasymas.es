import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "editorial_notes" (
    "id" serial PRIMARY KEY NOT NULL,
    "post_id" integer,
    "work_id" integer,
    "author_id" integer,
    "body" varchar NOT NULL,
    "revision" numeric DEFAULT 1 NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "editorial_draft_operations" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar NOT NULL,
    "signature" varchar NOT NULL,
    "author_id" integer,
    "post_id" integer,
    "work_id" integer,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "editorial_notes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "editorial_draft_operations_id" integer;
  ALTER TABLE "editorial_notes" ADD CONSTRAINT "editorial_notes_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "editorial_notes" ADD CONSTRAINT "editorial_notes_work_id_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."works"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "editorial_notes" ADD CONSTRAINT "editorial_notes_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "editorial_draft_operations" ADD CONSTRAINT "editorial_draft_operations_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "editorial_draft_operations" ADD CONSTRAINT "editorial_draft_operations_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "editorial_draft_operations" ADD CONSTRAINT "editorial_draft_operations_work_id_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."works"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "editorial_notes_post_idx" ON "editorial_notes" USING btree ("post_id");
  CREATE INDEX "editorial_notes_work_idx" ON "editorial_notes" USING btree ("work_id");
  CREATE INDEX "editorial_notes_author_idx" ON "editorial_notes" USING btree ("author_id");
  CREATE INDEX "editorial_notes_updated_at_idx" ON "editorial_notes" USING btree ("updated_at");
  CREATE INDEX "editorial_notes_created_at_idx" ON "editorial_notes" USING btree ("created_at");
  CREATE UNIQUE INDEX "editorial_draft_operations_key_idx" ON "editorial_draft_operations" USING btree ("key");
  CREATE INDEX "editorial_draft_operations_author_idx" ON "editorial_draft_operations" USING btree ("author_id");
  CREATE INDEX "editorial_draft_operations_post_idx" ON "editorial_draft_operations" USING btree ("post_id");
  CREATE INDEX "editorial_draft_operations_work_idx" ON "editorial_draft_operations" USING btree ("work_id");
  CREATE INDEX "editorial_draft_operations_updated_at_idx" ON "editorial_draft_operations" USING btree ("updated_at");
  CREATE INDEX "editorial_draft_operations_created_at_idx" ON "editorial_draft_operations" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_editorial_notes_fk" FOREIGN KEY ("editorial_notes_id") REFERENCES "public"."editorial_notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_editorial_draft_operations_fk" FOREIGN KEY ("editorial_draft_operations_id") REFERENCES "public"."editorial_draft_operations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_editorial_notes_id_idx" ON "payload_locked_documents_rels" USING btree ("editorial_notes_id");
  CREATE INDEX "payload_locked_documents_rels_editorial_draft_operations_idx" ON "payload_locked_documents_rels" USING btree ("editorial_draft_operations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "editorial_notes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "editorial_draft_operations_id";
  DROP TABLE "editorial_draft_operations";
  DROP TABLE "editorial_notes";`)
}
