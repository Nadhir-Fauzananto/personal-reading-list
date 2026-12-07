import {z} from "zod"

const VolumeSchema = z.object({
    id: z.string(),
    volumeInfo: z.object({
        title: z.string().optional(),
        authors: z.array(z.string()).optional(),
        publishedDate: z.string().optional(),
        publisher: z.string().optional(),
        description: z.string().optional(),
        pageCount: z.number().optional(),
        imageLinks: z.object({
            thumbnail: z.string().optional()
        }).optional(),
        industryIdentifiers: z.array(z.object({
            type: z.string(),
            identifier: z.string()
        })).optional()
    })
})

const SearchResponseSchema = z.object({
    items: z.array(VolumeSchema).optional()
})

export interface ExternalBook {
    externalId: string;
    source: "GOOGLE_BOOKS";
    title: string;
    authors: string[] | null;
    coverUrl: string | null;
    description: string | null;
    pageCount: number | null;
    isbn: string | null;
    publishedDate: string | null;
    publisher: string | null
}

function pickIsbn(identifiers?: {type: string; identifier: string}[]): string | null {
    if (!identifiers) {
        return null
    }
    
    const isbn13 = identifiers.find((i) => i.type === "ISBN_13")
    const isbn10 = identifiers.find((i) => i.type === "ISBN_10")

    return isbn13?.identifier ?? isbn10?.identifier ?? null
}

export async function searchBooks(query: string): Promise<ExternalBook[]> {
    const url = new URL("https://www.googleapis.com/books/v1/volumes")
    url.searchParams.set("q", query)
    url.searchParams.set("key", process.env.GOOGLE_BOOKS_API_KEY ?? "")

    const res = await fetch(url, {signal: AbortSignal.timeout(8000)})

    if (!res.ok) {
        if (res.status === 429) {
            throw new Error("Google Books API quota exceeded. Try again later.")
        }
        throw new Error(`Google Books API request failed with status ${res.status}`)
    }

    const json = await res.json()
    const parsed = SearchResponseSchema.safeParse(json)
    if (!parsed.success) {
        throw new Error("Unexpected response from Google Books API.")
    }

    return (parsed.data.items ?? [])
        .filter((item) => item.volumeInfo.title)
        .map((item) => ({
            externalId: item.id,
            source: "GOOGLE_BOOKS" as const,
            title: item.volumeInfo.title!,
            authors: item.volumeInfo.authors ?? null,
            coverUrl: item.volumeInfo.imageLinks?.thumbnail ?? null,
            description: item.volumeInfo.description ?? null,
            pageCount: item.volumeInfo.pageCount ?? null,
            isbn: pickIsbn(item.volumeInfo.industryIdentifiers),
            publishedDate: item.volumeInfo.publishedDate ?? null,
            publisher: item.volumeInfo.publisher ?? null
        }));
}