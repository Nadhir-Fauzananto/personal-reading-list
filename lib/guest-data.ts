
import sampleBooks from "@/sample-books.json"

export interface GuestEntry {
    title: string;
    authors: string[];
    coverUrl: string | null;
    status: "PLANNED" | "READING" | "FINISHED";
    rating: number | null;
    reviewText: string | null;
    tags: string[];
    notes: string[]
}

export const GUEST_SHELVES = [
    {id: "planned", name: "Planned"},
    {id: "currently-reading", name: "Currently Reading"},
    {id: "finished", name: "Finished"}
] as const

const demoOverlay: Record<string, Partial<Omit<GuestEntry, "title" | "authors" | "coverUrl">>> = {
    "The Great Gatsby": {
        status: "FINISHED",
        rating: 5,
        reviewText: "A timeless classic about ambition and the American Dream.",
        tags: ["classic", "must-read"],
        notes: ["The green light symbolism is beautifully understated."]
    },
    "1984": {
        status: "FINISHED",
        rating: 4,
        reviewText: "Chillingly relevant even today.",
        tags: ["dystopian", "classic"],
        notes: ["Newspeak as a concept is genuinely unsettling."]
    },
    "To Kill a Mockingbird": {
        status: "READING",
        tags: ["classic", "social-justice"],
        notes: ["Scout's narration is a masterstroke."]
    },
    "Pride and Prejudice": {
        status: "PLANNED",
        tags: ["classic", "romance"]
    }
}

export function getGuestReadingList(): GuestEntry[] {
    return Object.entries(demoOverlay).map(([title, overlay]) => {
        const book = sampleBooks.find((b) => b.title === title)
        if (!book) {
            throw new Error(`Sample book not found in the catalog: ${title}`)
        }
        return {
            title: book.title,
            authors: [book.author],
            coverUrl: book.coverUrl,
            status: overlay.status ?? "PLANNED",
            rating: overlay.rating ?? null,
            reviewText: overlay.reviewText ?? null,
            tags: overlay.tags ?? [],
            notes: overlay.notes ?? []
        }
    })
}