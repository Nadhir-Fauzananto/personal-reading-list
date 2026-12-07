import { db } from "@/lib/db"
import type { ExternalBook } from "@/lib/external-books"

export interface BookSearchResult extends ExternalBook {
    entryId: string | null
}

export async function addBookToReadingList(userId: string, book: ExternalBook) {
    const existingBook = await db
        .selectFrom("Book")
        .selectAll()
        .where("source", "=", book.source)
        .where("externalId", "=", book.externalId)
        .executeTakeFirst()

    const bookRow = existingBook ?? (await db
        .insertInto("Book")
        .values({
            externalId: book.externalId,
            source: book.source,
            title: book.title,
            authors: book.authors,
            coverUrl: book.coverUrl,
            description: book.description,
            pageCount: book.pageCount,
            isbn: book.isbn,
            publishedDate: book.publishedDate,
            publisher: book.publisher
        })
        .returningAll()
        .executeTakeFirstOrThrow()
    )

    const existingEntry = await db
        .selectFrom("ReadingEntry")
        .select("id")
        .where("userId", "=", userId)
        .where("bookId", "=", bookRow.id)
        .executeTakeFirst()

    if (existingEntry) {
        return {alreadyInList: true, entryId: existingEntry.id}
    }

    const newEntry = await db 
        .insertInto("ReadingEntry")
        .values({ 
            userId, 
            bookId: bookRow.id, 
            status: "PLANNED"})
        .returningAll()
        .executeTakeFirstOrThrow()
    
    return {alreadyInList: false, entryId: newEntry.id}
}

export async function getReadingList(userId: string) {
    return db
        .selectFrom("ReadingEntry")
        .innerJoin("Book", "Book.id", "ReadingEntry.bookId")
        .select([
            "ReadingEntry.id",
            "ReadingEntry.status",
            "ReadingEntry.rating",
            "ReadingEntry.reviewText",
            "ReadingEntry.createdAt",
            "ReadingEntry.currentPage",
            "ReadingEntry.progressUpdatedAt",
            "ReadingEntry.shelfId",
            "Book.id as bookId",
            "Book.title",
            "Book.authors",
            "Book.coverUrl",
            "Book.pageCount"
        ])
        .where("ReadingEntry.userId", "=", userId)
        .execute()
}

export async function removeReadingEntry(userId: string, entryId: string) {
    await db
        .deleteFrom("ReadingEntry")
        .where("id", "=", entryId)
        .where("userId", "=", userId)
        .execute()
}

export async function getExistingEntryIds(
    userId: string,
    source: string,
    externalIds: string[]
): Promise<Map<string, string>> {
    if (externalIds.length === 0) {
        return new Map()
    }

    const rows = await db
        .selectFrom("ReadingEntry")
        .innerJoin("Book", "Book.id", "ReadingEntry.bookId")
        .select(["Book.externalId", "ReadingEntry.id as entryId"])
        .where("ReadingEntry.userId", "=", userId)
        .where("Book.source", "=", source)
        .where("Book.externalId", "in", externalIds)
        .execute()
    
    return new Map(rows.map((r) => [r.externalId, r.entryId]))
}

export async function updateReadingEntry(
    userId: string,
    entryId: string,
    data: {
        status?: "PLANNED" | "READING" | "FINISHED";
        rating?: number | null;
        reviewText?: string | null;
        currentPage?: number | null;
    }
) {
    const finishedAt = data.status === "FINISHED" 
        ? new Date()
        : data.status !== undefined ? null
        : undefined

    const progressUpdatedAt = data.currentPage !== undefined
        ? new Date()
        : undefined
    await db 
        .updateTable("ReadingEntry")
        .set({
            ...data, 
            ...(finishedAt !== undefined ? {finishedAt} : {}),
            ...(progressUpdatedAt !== undefined ? {progressUpdatedAt} : {}),
            updatedAt: new Date(),
        })
        .where("id", "=", entryId)
        .where("userId", "=", userId)
        .execute()
}

export async function getReadingEntryDetail(
    userId: string,
    entryId: string
) {
    return db
        .selectFrom("ReadingEntry")
        .innerJoin("Book", "Book.id", "ReadingEntry.bookId")
        .select([
            "ReadingEntry.id",
            "ReadingEntry.status",
            "ReadingEntry.rating",
            "ReadingEntry.reviewText",
            "ReadingEntry.createdAt",
            "ReadingEntry.finishedAt",
            "ReadingEntry.currentPage",
            "ReadingEntry.progressUpdatedAt",
            "ReadingEntry.shelfId",
            "Book.id as bookId",
            "Book.title",
            "Book.authors",
            "Book.coverUrl",
            "Book.description",
            "Book.pageCount",
            "Book.isbn",
            "Book.publishedDate",
            "Book.publisher",
            "Book.source",
            "Book.externalId"
        ])
        .where("ReadingEntry.id", "=", entryId)
        .where("ReadingEntry.userId", "=", userId)
        .executeTakeFirst()
}