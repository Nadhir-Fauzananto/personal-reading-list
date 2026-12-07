import { db } from "@/lib/db"

export interface DashboardStats {
    totalBooks: number;
    countsByStatus: Record<"PLANNED" | "READING" | "FINISHED", number>;
    averageRating: number | null;
    totalPagesRead: number
}

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
    const rows = await db
        .selectFrom("ReadingEntry")
        .innerJoin("Book", "Book.id", "ReadingEntry.bookId")
        .select(["ReadingEntry.status", "ReadingEntry.rating", "Book.pageCount"])
        .where("ReadingEntry.userId", "=", userId)
        .execute()

    const countsByStatus = {PLANNED: 0, READING: 0, FINISHED: 0}
    let ratingSum: number = 0
    let ratingCount: number = 0
    let totalPagesRead: number = 0
    
    for (const row of rows) {
        countsByStatus[row.status]++
        if (row.rating) {
            ratingSum += row.rating
            ratingCount++
        }
        if (row.status === "FINISHED" && row.pageCount) {
            totalPagesRead += row.pageCount
        }
    }

    return {
        totalBooks: rows.length,
        countsByStatus,
        averageRating: ratingCount > 0 ? ratingSum / ratingCount : null,
        totalPagesRead
    }
}   