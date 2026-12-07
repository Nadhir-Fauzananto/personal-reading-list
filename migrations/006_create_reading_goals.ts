import { Kysely, sql } from "kysely"

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("ReadingGoal")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("userId", "uuid", (c) => c.notNull().references("User.id").onDelete("cascade"))
        .addColumn("year", "integer", (c) => c.notNull())
        .addColumn("targetBooks", "integer", (c) => c.notNull())
        .addColumn("createdAt", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
        .addColumn("updatedAt", "timestamptz", (c) => c.notNull().defaultTo(sql`now()`))
        .addUniqueConstraint("ReadingGoal_userId_year_key", ["userId", "year"])
        .execute();        
        
}

export async function down(db: Kysely<any>) {
    await db.schema.dropTable("ReadingGoal").execute()
}