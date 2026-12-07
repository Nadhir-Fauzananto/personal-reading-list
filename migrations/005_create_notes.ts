import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("Note")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("entryId", "uuid", (c) => c.notNull().references("ReadingEntry.id").onDelete("cascade"))
        .addColumn("content", "text", (c) => c.notNull())
        .addColumn("createdAt", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
        .addColumn("updatedAt", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
        .execute();
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable("Note").execute();
}