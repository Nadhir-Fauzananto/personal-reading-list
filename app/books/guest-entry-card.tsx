"use client"

import type { GuestEntry } from "@/lib/guest-data"
import { useState } from "react"
import { GUEST_SHELVES } from "@/lib/guest-data"
// interface GuestEntry {
//     title: string;
//     authors: string[] | null;
//     coverUrl: string | null;
//     status: "PLANNED" | "READING" | "FINISHED";
//     rating: number | null;
//     reviewText: string | null;
//     tags: string[];
//     notes: string[]
// }

function defaultShelfId(status: GuestEntry["status"]): string {
    switch (status) {
        case "PLANNED": return "planned"
        case "READING" : return "currently-reading"
        case "FINISHED": return "finished"
    }
}

export function GuestEntryCard({entry}: {entry: GuestEntry}) {
    const [shelfId, setShelfId] = useState(defaultShelfId(entry.status))
    return (
        <li className="bg-muted rounded-xl border border-border p-5 flex flex-col sm:flex-row gap-5 my-5">
            {entry.coverUrl && 
                <img src={entry.coverUrl} alt={`Cover of ${entry.title}`}
                    className="w-48 h-72 object-cover rounded-lg shrink-0 self-center sm:self-auto"
                />}
            <div className="flex-1 space-y-3">
                <div>
                    <strong className="text-lg">{entry.title}</strong>
                    {entry.authors && entry.authors.length > 0 ? 
                        (<p className="text-sm text-foreground/70">Author: {entry.authors.join(", ")}</p>) :
                        (<p className="text-sm text-foreground/70">Author: No data</p>)
                    }
                </div>
            
            <p className="text-sm text-foreground/70">Status: {entry.status}</p>

            <select 
                value={shelfId} 
                onChange={(e) => setShelfId(e.target.value)}
                className="border border-border rounded-lg px-3 py-1.5 bg-background text-sm"
                aria-label="Shelf"
            >
                {GUEST_SHELVES.map((shelf) => (
                    <option key={shelf.id} value={shelf.id}>{shelf.name}</option>
                ))}
            </select>

            {Boolean(entry.rating) && <p className="text-sm">Rating: {entry.rating}/5</p>}
            {entry.reviewText && <p className="text-sm italic">{entry.reviewText}</p>}
            
            {entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {entry.tags.map((tag) => (
                        <span key={tag}
                            className="bg-background border border-border rounded-full px-3 py-1 text-sm"
                        >{tag}</span>
                    ))}
                </div>
            )}

            {entry.notes.length > 0 && (
                <div className="bg-background rounded-lg border border-border p-4 space-y-2">
                    <h4 className="font-semibold">Notes</h4>
                    <ul className="space-y-1 text-sm">
                        {entry.notes.map((note, i) => (
                            <li key={i}>{note}</li>
                        ))}
                    </ul>
                </div>
            )}
            </div>
        </li>
    )
}