import { Kysely, sql } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("Shelf")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("userId", "uuid", (c) => c.notNull().references("User.id").onDelete("cascade"))
        .addColumn("name", "text", (c) => c.notNull())
        .addColumn("isDefault", "boolean", (c) => c.notNull().defaultTo(false))
        .addColumn("position", "integer", (c) => c.notNull())
        .addUniqueConstraint("Shelf_userId_name_key", ["userId", "name"])
        .execute();
    
    await db.schema
        .alterTable("ReadingEntry")
        .addColumn("shelfId", "uuid", (c) => c.references("Shelf.id").onDelete("set null"))
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema
        .alterTable("ReadingEntry")
        .dropColumn("shelfId")
        .execute();
    await db.schema
        .dropTable("Shelf")
        .execute();


}