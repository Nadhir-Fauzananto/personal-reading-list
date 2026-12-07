"use client"

import { useState, useTransition } from "react"
import { addBook } from "@/lib/actions/add-book"
import { BookSearchResult } from "@/lib/books"
import { removeBook } from "@/lib/actions/remove-books"
import Link from "next/link"
import { getPublishYear } from "@/lib/publish-year"

interface SearchResponse {
    results?: BookSearchResult[];
    error?: string;
}


export function SearchClient({isGuest}:{isGuest: boolean}) {
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<BookSearchResult[]>([])
    const [searchError, setSearchError] = useState<string | null>(null)
    const [isSearching, setIsSearching] = useState(false)
    const [hasSearched, setHasSearched] = useState(false)
    const [entryIds, setEntryIds] = useState<Map<string, string>>(new Map())
    const [isPending, startTransition] = useTransition()
    async function handleSearch(e: React.FormEvent) {
        e.preventDefault()
        if (!query.trim()) {
            return
        }

        setIsSearching(true)
        setSearchError(null)

        try {
            const res = await fetch(`/api/books/search?q=${encodeURIComponent(query)}`)
            const data: SearchResponse = await res.json()

            if (!res.ok || data.error) {
                setSearchError(data.error ?? "Search failed.")
                setResults([])
            } else {
                const books = data.results ?? []
                setResults(books)
                setEntryIds(new Map(
                    books
                        .filter((b) => b.entryId)
                        .map((b) => [b.externalId, b.entryId as string])
                ))
            }
        } catch {
            setSearchError("Something went wrong. Please try again.")
            setResults([])
        } finally {
            setIsSearching(false)
            setHasSearched(true)
        }
    }

    function handleAdd(book: BookSearchResult) {
        startTransition(async () => {
            const result = await addBook(book)
            if (!("error" in result)) {
                setEntryIds((prev) => new Map(prev).set(book.externalId, result.entryId))
            }
        })
    }

    function handleRemove(book: BookSearchResult) {
        const entryId = entryIds.get(book.externalId)
        if (!entryId) {
            return
        } 

        startTransition(async () => {
            const result = await removeBook(entryId)
            if (!("error" in result)) {
                setEntryIds((prev) => {
                    const next = new Map(prev)
                    next.delete(book.externalId)
                    return next
                })
            }
        })
    }

    return (
        <div className="space-y-6 tracking-wider">
            <form onSubmit={handleSearch} className="flex gap-3">
                <input 
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for a book title, author or ISBN"
                    className="border border-border rounded-lg px-3 py-2 bg-background flex-1"
                    />
                <button 
                    type="submit" 
                    disabled={isSearching}
                    className="bg-accent text-background rounded-full px-6 py-2 font-semibold cursor-pointer"
                    >
                    {isSearching ? "Searching..." : "Search"}
                </button>
            </form>

            {searchError && <p className="text-accent text-sm" role="alert">{searchError}</p>}

            {hasSearched && !isSearching && !searchError && results.length === 0 && (
                <p className="bg-muted rounded-xl border border-border p-6 text-center text-foreground/70">
                    No books found. Try a different title or check the spelling.
                </p>
            )}

            <ul className="space-y-4">
                {results.map((book) => {
                    const inList = entryIds.has(book.externalId)
                    const year = getPublishYear(book.publishedDate)
                    return (
                        <li 
                            key={book.externalId} 
                            className="bg-muted rounded-xl border border-border p-5 flex flex-col sm:flex-row gap-5">
                            {book.coverUrl ? (
                                <img src={book.coverUrl} alt={`Cover of ${book.title}`} className="w-24 h-36 object-cover rounded-lg shrink-0 self-center sm:self-auto"/>
                            ) : (
                                <div className="w-24 h-36 shrink-0 self-center sm:self-auto rounded-lg bg-background border border-border flex items-center justify-center text-xs text-foreground/60 text-center p-2">
                                    <span>No cover available</span>
                                </div>
                            )}
                            <div className="flex-1 space-y-2">
                                <strong className="text-lg">{book.title}</strong>
                                {book.authors && 
                                    <p className="text-sm text-foreground/70">
                                        {book.authors.join(", ")}
                                    </p>}
                                <p className="text-sm text-foreground/60">
                                    {year && <span>{year}</span>}
                                    {year && book.pageCount ? " . ": ""}
                                    {book.pageCount ? <span>{book.pageCount} pages</span> : null}
                                </p>
                            
                            {isGuest ? (
                                <a href="/login" className="inline-block bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold">
                                    Sign in to add to your list
                                </a>
                            ) : (
                            <div className="flex gap-3 items-center">
                                <button
                                type="button"
                                disabled={isPending}
                                onClick={() => (inList ? handleRemove(book) : handleAdd(book))}
                                className={inList ? 
                                    "border border-border rounded-full px-4 py-1.5 text-sm cursor-pointer my-2" :
                                    "bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer my-2"
                                }
                            >
                                {inList ? "Remove from list" : "Add to my list"}
                            </button>
                            {inList && (
                                <Link href={`/books/${entryIds.get(book.externalId)}`} className="text-accent text-sm font-semibold">
                                    View details
                                </Link>
                            )}
                            </div>
                        )}
                        </div>
                    </li>
                    )
                })}
            </ul>

        </div>
    )
}