import { Kysely } from "kysely";

export async function up(db: Kysely<any>) {
    const usersWithoutShelves = await db
        .selectFrom("User as u")
        .leftJoin("Shelf as s", "s.userId", "u.id")
        .select("u.id")
        .where("s.id", "is", null)
        .distinct()
        .execute();

    for (const user of usersWithoutShelves) {
        await db
            .insertInto("Shelf")
            .values([
                {userId: user.id, name: "Planned", isDefault: true, position: 0},
                {userId: user.id, name: "Currently Reading", isDefault: true, position: 1},
                {userId: user.id, name: "Finished", isDefault: true, position: 2}
            ])
            .execute();
    }
}

export async function down() {
    // Intentionally irreversible: this migration backfills default shelves for
    // pre-existing users. There is no reliable way to distinguish the shelves
    // it created from shelves a user may have since created, renamed, or deleted
    // by hand, so rolling back would risk deleting unrelated data. Restore from
    // a database backup if this backfill needs to be undone.
}
