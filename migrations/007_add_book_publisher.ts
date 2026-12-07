import { Kysely } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .alterTable("Book")
        .addColumn("publisher", "text")
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema
        .alterTable("Book")
        .dropColumn("publisher")
        .execute()
}