import { auth } from "@/lib/auth"
import { getReadingList } from "@/lib/books"
import {EntryCard} from "./entry-card"
import { Suspense } from "react"
import { connection } from "next/server"
import { getTagsForEntries } from "@/lib/tags"
import { getNotesForEntries } from "@/lib/notes"
import { getGuestReadingList } from "@/lib/guest-data"
import { GuestEntryCard } from "./guest-entry-card"
import { getShelvesForUser } from "@/lib/shelves"
import type { GuestEntry } from "@/lib/guest-data"
import { Metadata } from "next"
import { BookCoverSlideShow } from "@/app/book-cover-slideshow"

export const metadata: Metadata = {title: "Bookshelf | My Reading List"}

const STATUSES = ["PLANNED", "READING", "FINISHED"] as const
const SORTS = [
    {value: "title", label: "Title"},
    {value: "author", label: "Author"},
    {value: "date-added", label: "Date added"},
    {value: "rating", label: "Rating"}
] as const

async function BookSlideShow() {
    await connection()
    const session = await auth()

    if (!session?.user?.id) {
        return < BookCoverSlideShow books={getGuestReadingList()} visibleCount={6}/>
    }

    const entries = await getReadingList(session.user.id)
    if (entries.length === 0) {
        return null
    }
    return <BookCoverSlideShow books={entries} visibleCount={6}/>
}

function sortGuestEntries(entries: GuestEntry[], sort?: string) {
    const sorted = [...entries]
    switch (sort) {
        case "title":
            sorted.sort((a, b) => a.title.localeCompare(b.title))
            break
        case "author":
            sorted.sort((a, b) => (a.authors?.[0] ?? "").localeCompare(b.authors?.[0] ?? ""))
            break
        case "rating":
            sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
            break
    }
    return sorted
}

async function BooksList({
    searchParams
}: {
    searchParams: Promise<{status?: string; sort?: string; author?: string; shelfId?: string}>
}) {


    await connection()
    const {status, author, sort, shelfId} = await searchParams
    const session = await auth()

    if (!session?.user?.id) {
        const guestEntries = getGuestReadingList()
        const filtered = status ? guestEntries.filter((e) => e.status === status) : guestEntries
        const authorFiltered = author ? filtered.filter((e) => e.authors?.some((a) => a.toLowerCase().includes(author.toLowerCase()))) : filtered
        const sorted = sortGuestEntries(authorFiltered, sort)
        return (
            <>
                <p>Browsing a sample list as a guest - sign in to build your own library.</p>
                <ul>
                    {sorted.map((entry) => (
                        <GuestEntryCard key={entry.title} entry={entry}/>
                    ))}
                </ul>
            </>
        )
    }

    const entries = await getReadingList(session.user.id)
    const filtered = status ? entries.filter((e) => e.status === status) : entries
    const authorFiltered = author ? filtered.filter((e) => e.authors?.some((a) => a.toLowerCase().includes(author.toLowerCase()))) : filtered
    const tagsByEntry = await getTagsForEntries(filtered.map((e) => e.id))
    const notesByEntry = await getNotesForEntries(filtered.map((e) => e.id))
    const sorted = [...authorFiltered]

    switch (sort) {
        case "title":
            sorted.sort((a, b) => a.title.localeCompare(b.title))
            break
        case "author":
            sorted.sort((a, b) => (a.authors?.[0] ?? "").localeCompare(b.authors?.[0] ?? ""))
            break
        case "date-added":
            sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
            break
        case "rating":
            sorted.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
            break
    }
    
    if (sorted.length === 0) {
        return <p className="bg-muted rounded-xl border border-border p-6 text-center text-foreground/70">No books in the list yet.</p>
    }
    const shelfFiltered = shelfId ? sorted.filter((e) => e.shelfId === shelfId ): sorted

    if (shelfFiltered.length === 0) {
        return <p className="bg-muted rounded-xl border border-border p-6 text-center text-foreground/70">No books in the list yet.</p>
    }
    const shelves = await getShelvesForUser(session.user.id)

    return (
        <ul>
            {shelfFiltered.map((entry) => (
                <EntryCard 
                    key={entry.id} 
                    entry={entry} 
                    initialTags={tagsByEntry.get(entry.id) ?? []}
                    initialNotes={notesByEntry.get(entry.id) ?? []} 
                    shelves={shelves}/>      
            ))}
        </ul>
    )
}

async function BooksNav({
    searchParams,
}: {
    searchParams: Promise<{status?: string; author?: string; sort?: string; shelfId?: string}>
}) {
    await connection()
    const {status, sort, author, shelfId} = await searchParams
    const session = await auth()
    const shelves = session?.user?.id ? await getShelvesForUser(session.user.id) : []
    function buildHref(overrides: {status?: string; sort?: string; author?: string; shelfId?: string}) {
        const next = {status, sort, author, shelfId, ...overrides}
        const params = new URLSearchParams()
        if(next.status) {params.set("status", next.status)}
        if(next.sort) {params.set("sort", next.sort)}
        if(next.author) {params.set("author", next.author)}
        if(next.shelfId) {params.set("shelfId", next.shelfId)}
        const qs = params.toString()
        return qs ? `/books?${qs}` : "/books"
        
    }
    return (
        <div className="space-y-4">
            <div>
                <p className="text-sm font-semibold text-foreground/70 mb-2">Filter by status</p>
                <nav className="flex gap-2 flex-wrap">
                    <a href={buildHref({status: undefined})} className={!status ? "bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold" : "bg-muted border border-border rounded-full px-4 py-1.5 text-sm"}>All</a>
                    {STATUSES.map((s) => (
                        <a key={s} href={buildHref({status: s})} className={status === s ? "bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold" : "bg-muted border border-border rounded-full px-4 py-1.5 text-sm"}>{s}</a>
                    ))}
                </nav>
            </div>
            
            <nav className="bg-muted rounded-xl border border-border px-6 py-4 flex gap-2 flex-wrap items-center">
                Sort by:{" "}
                {SORTS.map(({value, label}) => (
                    <a 
                        key={value} 
                        href={buildHref({sort: value})} 
                        className={sort === value ? "bg-accent text-background rounded-full px-5 py-1.5 text-sm font-semibold mx-0.5" : "bg-muted border border-border rounded-full px-5 py-1.5 text-sm mx-0.5"}
                        >{label}</a>
                ))}
            </nav>

            <form method="get">
                {status && <input type="hidden" name="status" value={status}/>}
                {sort && <input type="hidden" name="sort" value={sort}/>}
                <input 
                    type="text" 
                    name="author" 
                    defaultValue={author ?? ""} 
                    placeholder="Filter by author"
                    className="border border-border rounded-lg px-3 py-1.5 bg-background w-56 mx-2"
                    />
                <button 
                    type="submit"
                    className="bg-accent text-background rounded-full px-3 py-1.5 text-sm font-semibold min-w-0 cursor-pointer"
                >Filter</button>
            </form>
            
            <div>
                <p className="text-sm font-semibold text-foreground/70 mb-2">Filter by shelf</p>
                <nav className="flex gap-2 flex-wrap">
                    <a 
                        href={buildHref({shelfId: undefined})}
                        className={!shelfId ? "bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold" : "bg-muted border border-border rounded-full px-4 py-1.5 text-sm"}
                        >
                        All shelves
                    </a>
                    {shelves.map((shelf) => (
                        <a 
                            key={shelf.id} 
                            href={buildHref({shelfId: shelf.id})}
                            className={shelfId === shelf.id ? "bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold mx-2" : "bg-muted border border-border rounded-full px-4 py-1.5 text-sm mx-2"}
                            >
                            {shelf.name}
                        </a>
                    ))}
                </nav>
            </div>
            
        </div>
    )
}

export default function BooksPage({
    searchParams,
}: {
    searchParams: Promise<{status?: string; author?: string; sort?: string; shelfId?: string}>
}) {
    return (
        <div className="p-4 sm:p-10 max-w-[90rem] space-y-6">
            <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-10 space-y-8 lg:space-y-0">
                <div className="space-y-8">
                    <h1 className="text-4xl font-bold">My Reading List</h1>
                    <Suspense fallback={<p>Loading filters...</p>}>
                        <BooksNav searchParams={searchParams} />
                    </Suspense>
                    <Suspense fallback={<p>Loading your reading list...</p>}>
                        <BooksList searchParams={searchParams} />
                    </Suspense>
                </div>
                <div className="lg:justify-self-end">
                    <Suspense fallback={null}>
                        <BookSlideShow/>
                    </Suspense>
                </div>
            </div>
        </div>
    )
}