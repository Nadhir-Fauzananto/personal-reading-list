import { Suspense } from "react";
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { auth } from "@/lib/auth"
import { getReadingEntryDetail } from "@/lib/books";
import { getTagsForEntries } from "@/lib/tags";
import { getNotesForEntries } from "@/lib/notes";
import { EntryCard } from "@/app/books/entry-card";
import { getShelvesForUser } from "@/lib/shelves";

export async function generateMetadata({params}: {params: Promise<{entryId: string}>}) {
    const {entryId} = await params
    const session = await auth()
    if (!session?.user?.id) {
        return {title: "Bookshelf | Book Details"}
    }

    const entry = await getReadingEntryDetail(session.user.id, entryId)
    if (!entry) {
        return {title: "Bookshelf | Book Not Found"}
    }

    return {title: `Bookshelf | ${entry.title}`}
}

async function BookDetail({params}: {params: Promise<{entryId: string}>}) {
    await connection()
    const {entryId} = await params
    const session = await auth()
    if (!session?.user?.id) {
        return <p>You must be signed in to view this page.</p>
    }

    const entry = await getReadingEntryDetail(session.user.id, entryId)
    if (!entry) {
        notFound()
    }

    const [tags, notes] = await Promise.all([
        getTagsForEntries([entry.id]),
        getNotesForEntries([entry.id])
    ])

    const shelves = await getShelvesForUser(session.user.id)

    return (
        <div className="p-4 sm:p-10 max-w-4xl space-y-6">
            <div className="bg-muted rounded-xl border border-border p-6 flex flex-col sm:flex-row gap-6">
                {entry.coverUrl ? 
                    <img 
                        src={entry.coverUrl} 
                        alt={`Cover of ${entry.title}`}
                        className="w-48 h-72 object-cover rounded-lg shrink-0 self-center sm:self-auto"
                    /> : (
                        <div className="w-48 h-72 shrink-0 self-center sm:self-auto rounded-lg bg-background border border-border flex items-center justify-center text-sm text-foreground/60 text-center p-4">
                            No cover image found.
                        </div>
                    )}
                <div className="flex-1 space-y-3">
                    <h1 className="text-3xl font-bold">{entry.title}</h1>
                    {entry.authors ? <p className="text-lg text-foreground/70">Authors: {entry.authors.join(", ")}</p> : <p className="text-foreground/70">Authors: No data available</p>}
                    {entry.description ? <p className="text-md tracking-widest" >Description: {entry.description}</p> : <p className="text-sm text-foreground/60">Description: No data available</p>}
                </div>
            </div>
                
                <div className="bg-muted rounded-xl border border-border p-6">
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        <li><span className="text-foreground/60">Number of pages: </span>{entry.pageCount ? entry.pageCount: "No data available"}</li>
                        <li><span className="text-foreground/60">Publisher </span>{entry.publisher ?entry.publisher: "No data available"}</li>
                        <li><span className="text-foreground/60">Published date: </span>{entry.publishedDate ? entry.publishedDate : "No data available"}</li>
                        <li><span className="text-foreground/60">ISBN: </span>{entry.isbn ? entry.isbn : "No data available"}</li>
                        <li><span className="text-foreground/60">Date added: </span>{entry.createdAt ? entry.createdAt.toLocaleDateString("en-GB") : "No data available"}</li>
                        <li><span className="text-foreground/60">Finished at: </span>{entry.finishedAt ? entry.finishedAt.toLocaleDateString("en-GB") : "No data available"}</li>
                        
                        {entry.source === "GOOGLE_BOOKS"? 
                        (<li>
                            <a 
                                href={`https://books.google.com/books?id=${entry.externalId}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-block bg-accent text-background rounded-full px-5 py-2 text-sm font-semibold"
                            >
                                View on Google Books
                            </a>
                        </li>) 
                        : (
                            <li><span className="text-foreground/60">Source: No data available</span></li>
                        )}
                    </ul>
                </div>

            <EntryCard entry={entry} initialTags={tags.get(entry.id) ?? []} initialNotes={notes.get(entry.id) ?? []} shelves={shelves}/>
        </div>
    )
}

export default function BookDetailPage({params}: {params: Promise<{entryId: string}>}) {
    return (
        <Suspense fallback={<p>Loading book details...</p>}>
            <BookDetail params={params}/>
        </Suspense>
    )
}