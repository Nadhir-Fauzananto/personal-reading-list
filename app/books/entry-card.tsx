"use client"

import { useState, useTransition } from "react"
import { updateEntry } from "@/lib/actions/update-entry"
import { addTag, removeTag } from "@/lib/actions/tags"
import { addNote, editNote, removeNote } from "@/lib/actions/notes"
import Link from "next/link"
import { moveBookToShelfCheck } from "@/lib/actions/shelves"
import { computeProgressPercent } from "@/lib/reading-progress"

interface Entry {
    id: string;
    status: "PLANNED" | "READING" | "FINISHED";
    rating: number | null;
    reviewText: string | null;
    bookId: string;
    title: string;
    authors: string[] | null;
    coverUrl: string | null;
    pageCount: number | null;
    currentPage: number | null;
    progressUpdatedAt: Date | null;
    shelfId: string | null
}

interface Tag {
    id: string;
    name: string
}

interface Note {
    id: string;
    content: string;
    createdAt: Date;
}


export function EntryCard({entry, initialTags, initialNotes, shelves}: {entry: Entry; initialTags: Tag[]; initialNotes: Note[]; shelves: {id: string; name: string}[]}) {
    const [status, setStatus] = useState(entry.status)
    const [rating, setRating] = useState(entry.rating ?? 0)
    const [reviewText, setReviewText] = useState(entry.reviewText ?? "")
    const [tags, setTags] = useState(initialTags)
    const [newTagName, setNewTagName] = useState("")
    const [isPending, startTransition] = useTransition()
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [notes, setNotes] = useState(initialNotes)
    const [newNoteContent, setNewNoteContent] = useState("")
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
    const [editContent, setEditContent] = useState("")
    const [currentPage, setCurrentPage] = useState(entry.currentPage)
    const [shelfId, setShelfId] = useState(entry.shelfId)

    const currentProgress = computeProgressPercent(currentPage, entry.pageCount)

    function handleCurrentPageChange(newCurrentPage: number | null) {
        const previousCurrentPage = currentPage
        setCurrentPage(newCurrentPage)
        startTransition(async () => {
            const result = await updateEntry(entry.id, {currentPage: newCurrentPage})
            if (result && "error" in result) {
                setCurrentPage(previousCurrentPage)
                setErrorMessage(result.error)
            } else {
                setErrorMessage(null)
            }
        })
    }

    function handleStatusChange(newStatus: "PLANNED" | "READING" | "FINISHED") {
        const previousStatus = status
        setStatus(newStatus)
        startTransition(async () => {
            const result = await updateEntry(entry.id, {status: newStatus})
            if(result && "error" in result) {
                setStatus(previousStatus)
                setErrorMessage(result.error)
            } else {
                setErrorMessage(null)
            }
        })
    }

    function handleMarkFinished() {
        const previousStatus = status
        setStatus("FINISHED")
        startTransition(async () => {
            const result = await updateEntry(entry.id, {status: "FINISHED", currentPage})
            if(result && "error" in result) {
                setStatus(previousStatus)
                setErrorMessage(result.error)
            } else {
                setErrorMessage(null)
            }
        })
    }

    function handleSaveReview() {
        const previousReviewText = reviewText
        const previousRating = rating
        startTransition(async () => {
            const result = await updateEntry(entry.id, {rating: rating || null, reviewText: reviewText || null})
            if (result && "error" in result) {
                setReviewText(previousReviewText)
                setRating(previousRating)
                setErrorMessage(result.error)
            } else {
                setErrorMessage(null)
            }
        })
    }

    function handleAddTag() {
        const name = newTagName.trim()
        if (!name) {
            return
        }
        startTransition(async () => {
            const result = await addTag(entry.id, name)
            if ("tag" in result) {
                setTags((prev) => [...prev, result.tag])
                setNewTagName("")
                setErrorMessage(null)
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleRemoveTag(tagId: string) {
        startTransition(async () => {
            const result = await removeTag(entry.id, tagId)
            if (!("error" in result)) {
                setTags((prev) => prev.filter((t) => t.id !== tagId))
                setErrorMessage(null)
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleAddNote() {
        const content = newNoteContent.trim()
        if (!content) {
            return
        }
        startTransition(async () => {
            const result = await addNote(entry.id, content)
            if ("note" in result) {
                setNotes((prev) => [...prev, result.note])
                setNewNoteContent("")
                setErrorMessage(null)
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleDeleteNote(noteId: string) {
        startTransition(async () => {
            const result = await removeNote(noteId)
            if (!("error" in result)) {
                setNotes((prev) => prev.filter((n) => n.id !== noteId))
                setErrorMessage(null)
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleStartEditNote(note: Note) {
        setEditingNoteId(note.id)
        setEditContent(note.content)
    }

    function handleCancelEditNote() {
        setEditingNoteId(null)
        setEditContent("")
    }

    function handleSaveEditNote(noteId: string) {
        const content = editContent.trim()
        if (!content) {
            return
        }
        startTransition(async () => {
            const result = await editNote(noteId, content)
            if (!("error" in result)) {
                setNotes((prev) => prev.map((n) => (n.id === noteId ? {...n, content} : n))
                )
                setEditingNoteId(null)
                setEditContent("")
                setErrorMessage(null)
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleSelectShelf(newShelfId: string | null) {
        const previousShelfId = shelfId
        setShelfId(newShelfId)
        startTransition(async () => {
            const result = await moveBookToShelfCheck(entry.id, newShelfId)
            if (result && "error" in result) {
                setShelfId(previousShelfId)
                setErrorMessage(result.error)
            } else {
                setErrorMessage(null)
            }
        })
    }

    return (
        <li className="bg-muted rounded-xl border border-border p-5 flex flex-col sm:flex-row gap-5 my-5">
            {entry.coverUrl && 
                <Link href={`/books/${entry.id}`} className="shrink-0 self-center sm:self-auto">
                    <img src={entry.coverUrl} alt={`Cover of ${entry.title}`} className="w-48 h-72 object-cover rounded-lg m-3"/>
                </Link>}
            <div className="flex-1 space-y-4">
                <strong>
                    <Link href={`/books/${entry.id}`} className="px-2 w-full text-3xl">{entry.title}</Link>
                </strong>
                {entry.authors && entry.authors.length > 0 ? <p className="px-2 w-full my-1.5">Author: {entry.authors.join(", ")}</p> : <p className="px-2 w-full my-1.5">Author: No data</p>}
                {Boolean(entry.pageCount) ? <p className="px-2 w-full my-1.5 mb-3">Number of Pages: {entry.pageCount}</p> : <p className="px-2 w-full my-1.5 mb-3">Number of Pages: No data</p>}
            

            {errorMessage && <p role="alert">{errorMessage}</p>}
            
            <div className="flex gap-3 flex-wrap">
                <select
                    value={status}
                    disabled={isPending}
                    onChange={(e) => handleStatusChange(e.target.value as typeof status)}
                    className="border border-border rounded-lg px-3 py-1.5 bg-background text-sm"
                    aria-label="Reading status"
                >
                    <option value="PLANNED">Planned</option>
                    <option value="READING">Reading</option>
                    <option value="FINISHED">Finished</option>
                </select>

                <select
                    value={shelfId ?? ""}
                    disabled={isPending}
                    onChange={(e) => handleSelectShelf(e.target.value === "" ? null : e.target.value)}
                    className="border border-border rounded-lg px-3 py-1.5 bg-background text-sm"
                    aria-label="Shelf"
                    >
                    <option value="">Unassigned</option>
                    {shelves.map((shelf) => (
                        <option key={shelf.id} value={shelf.id}>{shelf.name}</option>
                    ))}
                </select>
            </div>

            {status === "READING" && (
                <div className="space-y-2">
                    <label className="text-sm text-foreground/70 flex flex-col gap-1 my-3">
                        {entry.pageCount ? `Current Page (of total ${entry.pageCount})` : "Progress (%)"}
                        <input 
                            type="number"
                            min={0}
                            max={entry.pageCount ?? 100}
                            value={currentPage ?? ""}
                            onChange={(e) => setCurrentPage(e.target.value === "" ? null: Number(e.target.value))}
                            onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault()
                                handleCurrentPageChange(currentPage)
                                }
                            }}
                            className="border border-border rounded-lg px-3 py-1.5 bg-background w-40"
                        />
                    </label>
                    <button 
                        type="button" 
                        disabled={isPending} 
                        onClick={() => handleCurrentPageChange(currentPage)}
                        className="bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer"
                        >
                        Save Progress
                    </button>
                    {entry.progressUpdatedAt && 
                    <p className="text-xs text-foreground/60 my-2">
                        Last Updated: {entry.progressUpdatedAt?.toLocaleDateString("en-GB")}
                    </p>}
                </div>
            )}

            <label className="text-sm text-foreground/70 block space-y-1">
                Reading Progress
                {currentProgress !== null && status === "READING" && 
                <progress 
                    value={currentProgress} 
                    max="100"
                    className="w-full h-3 my-3 rounded-full appearance-none [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:bg-accent [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-moz-progress-bar]:rounded-full"
                    >{currentProgress}%
                </progress>}
            </label>

            {currentProgress === 100 && status !== "FINISHED" && (
                <div className="bg-background rounded-lg border border-border p-3 py-4 flex items-center justify-between gap-3">
                    <p className="text-sm">You&apos;ve completed this book!</p>
                    <button 
                        type="button" 
                        disabled={isPending} 
                        onClick={() => (handleMarkFinished())}
                        className="bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer"
                        >
                        Mark as Finished
                    </button>
                </div>
            )}
            
            <div className="space-y-2">
                <label className="text-sm text-foreground/70 flex items-center gap-2">
                    Rating
                    <input 
                        type="number"
                        min={0}
                        max={5}
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault()
                            handleSaveReview()
                            }
                        }}
                        className="border border-border rounded-lg px-3 py-1.5 bg-background w-20"
                    />
                </label>

                <textarea 
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault()
                                handleSaveReview()
                            }
                        }}
                    placeholder={`Your review of ${entry.title}`}
                    className="border border-border rounded-lg px-3 py-2 bg-background w-full"
                />

                <button
                    type="button"
                    disabled={isPending}
                    onClick={handleSaveReview}
                    className="bg-accent text-background rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer my-2"
                >
                    Save
                </button>
            </div>

            <div className="bg-background rounded-lg border border-border p-4 space-y-3">
                <h4 className="font-semibold">Notes</h4>
                <ul className="space-y-2">
                    {notes.map((note) => (
                        <li key={note.id} className="text-sm">
                            {editingNoteId === note.id ? (
                                <div className="space-y-2">
                                    <textarea 
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" && !e.shiftKey) {
                                                e.preventDefault()
                                                handleSaveEditNote(note.id)
                                            }
                                        }}
                                        className="border border-border rounded-lg px-3 py-2 bg-background w-full"
                                    />
                                    <div className="flex gap-2">
                                        <button 
                                            type = "button" 
                                            disabled={isPending} 
                                            onClick={() => handleSaveEditNote(note.id)}
                                            className="bg-accent text-background rounded-full px-3 py-1 text-xs font-semibold cursor-pointer"
                                        >
                                            Save
                                        </button>
                                        <button 
                                            type = "button" 
                                            disabled={isPending} 
                                            onClick={handleCancelEditNote}
                                            className="border border-border rounded-full px-3 py-1 text-xs cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between gap-3">
                                    <span>{note.content}</span>
                                    <div className="flex gap-2 shrink-0">
                                        <button 
                                            type = "button" 
                                            disabled={isPending} 
                                            onClick={() => handleStartEditNote(note)}
                                            className="border border-border rounded-full px-3 py-1 text-xs cursor-pointer"
                                        >
                                            Edit
                                        </button>
                                        <button 
                                            type = "button" 
                                            disabled={isPending} 
                                            onClick={() => handleDeleteNote(note.id)}
                                            className="border border-border rounded-full px-3 py-1 text-xs cursor-pointer"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
                <div className="flex flex-col gap-2">
                    <textarea 
                        value={newNoteContent}
                        onChange={(e) => setNewNoteContent(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault()
                                handleAddNote()
                            }
                        }}
                        placeholder="Add a note..."
                        className="border border-border rounded-lg px-3 py-2 bg-background flex-1"
                    />
                    <button 
                        type="button" 
                        disabled={isPending} 
                        onClick={handleAddNote}
                        className="bg-accent text-background rounded-full px-3 py-2 mt-2 w-24 text-xs font-semibold cursor-pointer"
                    >
                        Add Note
                    </button>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
                {tags.map((tag) => (
                    <span 
                        key={tag.id}
                        className="bg-background border border-border rounded-full px-3 py-1 text-sm flex items-center gap-1"
                    >
                        {tag.name}{" "}
                        <button 
                            type="button" 
                            disabled={isPending} 
                            onClick={() => handleRemoveTag(tag.id)}
                            className="text-foreground/60 hover:text-foreground cursor-pointer"
                            aria-label={`Remove tag ${tag.name}`}
                        >
                            X
                        </button>
                    </span>
                ))}
                <input 
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault()
                            handleAddTag()
                        }
                    }}
                    placeholder="Add tag"
                    className="border border-border rounded-lg px-3 py-1.5 bg-background text-sm w-32"
                    aria-label="Add tag"
                />
                <button
                    type="button"
                    disabled={isPending}
                    onClick={handleAddTag}
                    className="bg-accent text-background rounded-full px-3 py-1.5 text-sm font-semibold cursor-pointer"
                >
                    Add tag
                </button>
            </div>
            </div>
        </li>
    )
}