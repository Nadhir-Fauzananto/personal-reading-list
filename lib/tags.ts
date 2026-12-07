import { db } from "@/lib/db"

export async function getOrCreateTag(userId: string, name: string) {
    const trimmedName = name.trim()

    const existing = await db
        .selectFrom("Tag")
        .selectAll()
        .where("userId", "=", userId)
        .where("name", "=", trimmedName)
        .executeTakeFirst()

    if (existing) {
        return existing
    }

    return db
        .insertInto("Tag")
        .values({userId, name: trimmedName})
        .returningAll()
        .executeTakeFirstOrThrow()
}

export async function addTagToEntry(
    userId: string,
    entryId: string,
    tagName: string) {
    
    const entry = await db
        .selectFrom("ReadingEntry")
        .select("id")
        .where("id", "=", entryId)
        .where("userId", "=", userId)
        .executeTakeFirst()
    
    if (!entry) {
        throw new Error("Entry not found")
    }

    const tag = await getOrCreateTag(userId, tagName)

    await db
        .insertInto("EntryTag")
        .values({entryId, tagId: tag.id})
        .onConflict((oc) => oc.doNothing())
        .execute()
    
    return tag
}

export async function removeTagFromEntry(
    userId: string,
    entryId: string,
    tagId: string) {

    await db
        .deleteFrom("EntryTag")
        .where("entryId", "=", entryId)
        .where("tagId", "=", tagId)
        .where("entryId", "in", (eb) => 
            eb.selectFrom("ReadingEntry")
            .select("id")
            .where("userId", "=", userId))
        .execute()
}

export async function getTagsForEntries(entryIds: string[]): Promise<Map<string, {id: string; name: string}[]>> {
    if (entryIds.length === 0) {
        return new Map()
    }

    const rows = await db
        .selectFrom("EntryTag")
        .innerJoin("Tag", "Tag.id", "EntryTag.tagId")
        .select(["EntryTag.entryId", "Tag.id as tagId", "Tag.name"])
        .where("EntryTag.entryId", "in", entryIds)
        .execute()

    const map = new Map<string, {id: string; name: string}[]>()
    for (const row of rows) {
        const list = map.get(row.entryId) ?? []
        list.push({id: row.tagId, name: row.name})
        map.set(row.entryId, list)
    }

    return map
}