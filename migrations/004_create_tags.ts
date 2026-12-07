import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("Tag")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("userId", "uuid", (c) => c.notNull().references("User.id").onDelete("cascade"))
        .addColumn("name", "text", (c) => c.notNull())
        .addUniqueConstraint("Tag_userId_name_key", ["userId", "name"])
        .execute();
    
    await db.schema
        .createTable("EntryTag")
        .addColumn("entryId", "uuid", (c) => c.notNull().references("ReadingEntry.id").onDelete("cascade"))
        .addColumn("tagId", "uuid", (c) => c.notNull().references("Tag.id").onDelete("cascade"))
        .addPrimaryKeyConstraint("EntryTag_pkey", ["entryId", "tagId"])
        .execute();
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable("EntryTag").execute();
    await db.schema.dropTable("Tag").execute()
}