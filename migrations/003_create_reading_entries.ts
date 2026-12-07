import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("ReadingEntry")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("userId", "uuid", (c) => c.notNull().references("User.id").onDelete("cascade"))
        .addColumn("bookId", "uuid", (c) => c.notNull().references("Book.id").onDelete("cascade"))
        .addColumn("status", "text", (c) => c.notNull().defaultTo("PLANNED").check(sql`status in ('PLANNED', 'READING', 'FINISHED')`))
        .addColumn("rating", "integer")
        .addColumn("reviewText", "text")
        .addColumn("startedAt", "timestamptz")
        .addColumn("finishedAt", "timestamptz")
        .addColumn("createdAt", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
        .addColumn("updatedAt", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
        .addUniqueConstraint("ReadingEntry_userId_bookId_key", ["userId", "bookId"])
        .execute();

    // create index for more efficient search for matching rows.
    // postgres db.selectFrom("ReadingEntry") can jump to the matching rows 
    // instead of scanning every ReadingEntry row
    await db.schema
        .createIndex("ReadingEntry_userId_status_index")
        .on("ReadingEntry")
        .columns(["userId", "status"])
        .execute();
    }

export async function down(db: Kysely<any>) {
    await db.schema.dropTable("ReadingEntry").execute();
}