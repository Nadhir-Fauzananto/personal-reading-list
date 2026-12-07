import {NextRequest, NextResponse} from "next/server"
import {auth} from "@/lib/auth"
import { searchBooks } from "@/lib/external-books"
import { getExistingEntryIds } from "@/lib/books"

export async function GET(request: NextRequest) {
    const session = await auth()
    const query = request.nextUrl.searchParams.get("q")

    if(!query || query.trim().length === 0) {
        return NextResponse.json(
            {error: "Missing search query"},
            {status: 400})
    }

    try {
        const books = await searchBooks(query)
        const entryIds = session?.user?.id
            ? await getExistingEntryIds(session.user.id, "GOOGLE_BOOKS", books.map((b) => b.externalId))
            : new Map<string, string>()
            
        const results = books.map((book) => ({
            ...book,
            entryId: entryIds.get(book.externalId) ?? null
        }))

        return NextResponse.json({results})
    } catch (error) {
        const message = error instanceof Error ? error.message : "Search failed"
        return NextResponse.json(
            {error: message},
            {status: 502})
    }
}