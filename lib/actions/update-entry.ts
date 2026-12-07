"use server"

import { auth } from "@/lib/auth"
import {updateReadingEntry} from "@/lib/books"

type UpdateEntryResult = {success: true} | {error: string}

export async function updateEntry(
    entryId: string,
    data: {
        status?: "PLANNED" | "READING" | "FINISHED";
        rating?: number | null;
        reviewText?: string | null;
        currentPage?: number | null;
    }
):Promise<UpdateEntryResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return { error: "Must be signed in to update your list."} 
    }
    if (data.currentPage && data.currentPage < 0) {
        return {error: "Current page must not be negative."}
    }
    try {
        await updateReadingEntry(session.user.id, entryId, data)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to update entry."}
    }
}