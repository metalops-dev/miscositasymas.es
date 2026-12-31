import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_product_categories_icon" AS ENUM('package', 'scissors', 'book-open', 'shopping-bag', 'palette', 'ruler', 'wrench', 'pen-tool', 'sparkles', 'heart', 'gift', 'layers', 'boxes', 'hammer', 'lightbulb', 'graduation-cap', 'truck', 'tag');
  ALTER TABLE "product_categories" ADD COLUMN "icon" "enum_product_categories_icon" DEFAULT 'package' NOT NULL;
  UPDATE "product_categories" SET "icon" = 'scissors' WHERE "slug" = 'herramientas';
  UPDATE "product_categories" SET "icon" = 'book-open' WHERE "slug" = 'libros';
  UPDATE "product_categories" SET "icon" = 'shopping-bag' WHERE "slug" = 'accesorios';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "product_categories" DROP COLUMN "icon";
  DROP TYPE "public"."enum_product_categories_icon";`)
}
