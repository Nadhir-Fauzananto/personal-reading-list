import { Kysely } from "kysely";

export async function up(db: Kysely<any>) {
    await db.schema
        .alterTable("ReadingEntry")
        .addColumn("currentPage", "integer")
        .addColumn("progressUpdatedAt", "timestamptz")
        .execute()
}

export async function down(db: Kysely<any>) {
    await db.schema
        .alterTable("ReadingEntry")
        .dropColumn("currentPage")
        .dropColumn("progressUpdatedAt")
        .execute()
}