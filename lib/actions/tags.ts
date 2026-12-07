"use server"

import { auth } from "@/lib/auth"
import { addTagToEntry, removeTagFromEntry } from "@/lib/tags"

type TagActionResult = {tag: {id: string; name: string}} | {error: string}

export async function addTag(entryId: string, tagName: string): Promise<TagActionResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to add tags."}
    }
    if (!tagName.trim()) {
        return {error: "Tag name cannot be empty."}
    }

    try {
        const tag = await addTagToEntry(session.user.id, entryId, tagName)
        return {tag: {id: tag.id, name: tag.name}}
    } catch (error) {
        console.error(error)
        return {error: "Failed to add tag."}
    }
}

type RemoveTagResult = {success: true} | {error: string}

export async function removeTag(entryId: string, tagId: string): Promise<RemoveTagResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to remove tags."}
    }

    try {
        await removeTagFromEntry(session.user.id, entryId, tagId)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to remove tag."}
    }
}