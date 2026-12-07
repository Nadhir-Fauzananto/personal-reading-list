import { db } from "@/lib/db"

export async function seedShelves(userId: string) {
    await db
        .insertInto("Shelf")
        .values([
            {userId, name: "Planned", isDefault: true, position: 0},
            {userId, name: "Currently Reading", isDefault: true, position: 1},
            {userId, name: "Finished", isDefault: true, position: 2}
        ])
        .execute()
}

export async function getShelvesForUser(userId: string) {
    return db
        .selectFrom("Shelf")
        .selectAll()
        .where("userId", "=", userId)
        .orderBy("position", "asc")
        .execute()
}

export async function createShelf(userId: string, name: string) {
    return db
        .insertInto("Shelf")
        .values((eb) => ({
            userId,
            name,
            isDefault: false,
            position: eb
                .selectFrom("Shelf")
                .select((eb) => eb(
                    eb.fn.coalesce(eb.fn.max<number>("position"),
                    eb.val(-1)),
                    "+",
                    1)
                    .as("nextPosition"))
                .where("userId", "=", userId)
        }))
        .returningAll()
        .executeTakeFirstOrThrow()
}

export async function renameShelf(
    userId: string, 
    shelfId: string, 
    name: string) {
    return db
        .updateTable("Shelf")
        .set({name})
        .where("Shelf.id", "=", shelfId)
        .where("userId", "=", userId)
        .execute()
}

export async function deleteShelf(
    userId: string, 
    shelfId: string) {
    const shelf = await db
        .selectFrom("Shelf")
        .select("isDefault")
        .where("id", "=", shelfId)
        .where("userId", "=", userId)
        .executeTakeFirst()

    if (!shelf || shelf.isDefault) {
        throw new Error("Cannot delete this shelf")
    }

    return db
        .deleteFrom("Shelf")
        .where("id", "=", shelfId)
        .where("userId", "=", userId)
        .execute()
}

export async function moveBookToShelf(
    userId: string,
    entryId: string,
    shelfId: string | null) {

    if (shelfId !== null) {
        const shelf = await db
            .selectFrom("Shelf")
            .select("id")
            .where("id", "=", shelfId)
            .where("userId", "=", userId)
            .executeTakeFirst()
        if (!shelf) {
            throw new Error("Shelf not found")
        }
    }


    return db
        .updateTable("ReadingEntry")
        .set({shelfId})
        .where("userId", "=", userId)
        .where("id", "=", entryId)
        .execute()
}

export async function reorderShelves(userId: string, orderedShelfIds: string[]) {
    await Promise.all(
        orderedShelfIds.map((shelfId, index) =>
            db
            .updateTable("Shelf")
            .set({position: index})
            .where("id", "=", shelfId)
            .where("userId", "=", userId)
            .execute()
        )
    )
}

export async function getBookCountsByShelf(userId: string): Promise<Map<string, number>> {
    const rows = await db
        .selectFrom("ReadingEntry")
        .select(["shelfId", db.fn.countAll().as("count")])
        .where("userId", "=", userId)
        .where("shelfId", "is not", null)
        .groupBy("shelfId")
        .execute()

    return new Map(rows.map((r) => [r.shelfId as string, Number(r.count)]))
}