import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("Book")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("externalId", "text", (c) => c.notNull())
        .addColumn("source", "text", (c) => c.notNull())
        .addColumn("title", "text" , (c) => c.notNull())
        .addColumn("authors", sql`text[]`)
        .addColumn("coverUrl", "text")
        .addColumn("description", "text")
        .addColumn("pageCount", "integer")
        .addColumn("isbn", "text")
        .addColumn("publishedDate", "text")
        .addUniqueConstraint("Book_source_externalId_key", ["source", "externalId"])
        .execute();
    }

export async function down(db: Kysely<any>) {
    await db.schema.dropTable("Book").execute();
}