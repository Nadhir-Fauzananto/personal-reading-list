import {Kysely, sql} from "kysely"

export async function up(db: Kysely<any>) {
    await db.schema
        .createTable("User")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("name", "text")
        .addColumn("email", "text", (c) => c.notNull().unique())
        .addColumn("emailVerified", "timestamptz")
        .addColumn("image", "text")
        .addColumn("passwordHash", "text")
        .execute();

    
    await db.schema
        .createTable("Account")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("userId", "uuid", (c) => c.notNull().references("User.id").onDelete("cascade"))
        .addColumn("type", "text", (c) => c.notNull())
        .addColumn("provider", "text", (c) => c.notNull())
        .addColumn("providerAccountId", "text", (c) => c.notNull())
        .addColumn("refresh_token", "text")
        .addColumn("access_token", "text")
        .addColumn("expires_at", "integer")
        .addColumn("token_type", "text")
        .addColumn("scope", "text")
        .addColumn("id_token", "text")
        .addColumn("session_state", "text")
        .addUniqueConstraint("Account_provider_providerAccountId_key", ["provider", "providerAccountId"])
        .execute();

    await db.schema
        .createTable("Session")
        .addColumn("id", "uuid", (c) => c.primaryKey().defaultTo(sql`gen_random_uuid()`))
        .addColumn("sessionToken", "text", (c) => c.notNull().unique())
        .addColumn("userId", "uuid", (c) => c.notNull().references("User.id").onDelete("cascade"))
        .addColumn("expires", "timestamptz", (c) => c.notNull())
        .execute();

    await db.schema
        .createTable("VerificationToken")
        .addColumn("identifier", "text", (c) => c.notNull())
        .addColumn("token", "text", (c) => c.notNull())
        .addColumn("expires", "timestamptz", (c) => c.notNull())
        .addPrimaryKeyConstraint("VerificationToken_pkey", ["identifier", "token"])
        .execute();
    }

    // delete the tables. Order of deletion is important. 
    // "Session" and "Account" need to be deleted before "User" as both have references pointing at "User"
    // Otherwise, delete will fail.
    export async function down(db: Kysely<any>) {
        await db.schema.dropTable("VerificationToken").execute();
        await db.schema.dropTable("Session").execute();
        await db.schema.dropTable("Account").execute();
        await db.schema.dropTable("User").execute();
    }