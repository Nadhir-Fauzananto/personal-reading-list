import {db} from "@/lib/db"

export async function addNoteToEntry(
    userId: string,
    entryId: string,
    content: string
    ) {
    const entry = await db
            .selectFrom("ReadingEntry")
            .select("id")
            .where("id", "=", entryId)
            .where("userId", "=", userId)
            .executeTakeFirst()

    if (!entry) {
        throw new Error("Entry not found")
    }

    return db
        .insertInto("Note")
        .values({entryId, content})
        .returningAll()
        .executeTakeFirstOrThrow()
}

export async function updateNote(
    userId: string,
    noteId: string,
    content: string
    ) {
    await db
        .updateTable("Note")
        .set({content, updatedAt: new Date()})
        .where("id", "=", noteId)
        .where("entryId", "in", (eb) => 
            eb
                .selectFrom("ReadingEntry")
                .select("id")
                .where("userId", "=", userId)
            )
        .execute()
}

export async function deleteNote(userId: string, noteId: string) {
    await db
        .deleteFrom("Note")
        .where("id", "=", noteId)
        .where("entryId", "in", (eb) => 
            eb
                .selectFrom("ReadingEntry")
                .select("id")
                .where("userId", "=", userId)
            )
        .execute()
}

export async function getNotesForEntries(
    entryIds: string[])
    :Promise<Map<string, {id: string; content: string; createdAt: Date}[]>> {
    
    if (entryIds.length === 0) {
        return new Map()
    }

    const rows = await db
        .selectFrom("Note")
        .select(["id", "entryId", "content", "createdAt"])
        .where("entryId", "in", entryIds)
        .orderBy("createdAt", "asc")
        .execute()

    const map = new Map<string, {id: string; content: string; createdAt: Date}[]>
    for (const row of rows) {
        const list = map.get(row.entryId) ?? []
        list.push({id: row.id, content: row.content, createdAt: row.createdAt})
        map.set(row.entryId, list)
    }
    return map
}

