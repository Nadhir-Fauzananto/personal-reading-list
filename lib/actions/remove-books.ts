"use server"

import {auth} from "@/lib/auth"
import { removeReadingEntry } from "@/lib/books"

type UpdateRemoveResult = {success: true} | {error: string}

export async function removeBook(entryId: string): Promise<UpdateRemoveResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to remove books."}
    }

    try {
        await removeReadingEntry(session.user.id, entryId)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to remove book from the list."}
    }
}