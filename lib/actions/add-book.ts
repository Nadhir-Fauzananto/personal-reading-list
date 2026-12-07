"use server"

import { auth } from "@/lib/auth"
import { addBookToReadingList } from "@/lib/books"
import type { ExternalBook } from "@/lib/external-books"

type UpdateAddResult = {error: string} | {entryId: string}

export async function addBook(book: ExternalBook): Promise<UpdateAddResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to add books."}
    }

    try {
        const result = await addBookToReadingList(session.user.id, book)
        return {entryId: result.entryId}
    } catch (error) {
        console.error(error)
        return {error: "Failed to add book to your list."}
    }
}