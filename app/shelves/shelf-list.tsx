"use client"    

import { useState, useTransition } from "react"
import { DndContext, closestCenter, PointerSensor, KeyboardSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable"
import {CSS} from "@dnd-kit/utilities"
import { createShelfCheck, renameShelfCheck, deleteShelfCheck, reorderShelvesCheck } from "@/lib/actions/shelves"

interface ShelfWithCount {
    id: string
    name: string
    isDefault: boolean
    position: number
    bookCount: number
}

type OnRename = (
    shelfId: string,
    newName: string
) => void

type OnDelete = (
    shelfId: string
) => void


function SortableShelfRow({shelf, onRename, onDelete}: {shelf: ShelfWithCount, onRename: OnRename, onDelete: OnDelete}) {
    const {attributes, listeners, setNodeRef, transform, transition} = useSortable({id: shelf.id})
    const [renameInput, setRenameInput] = useState(shelf.name)
    const style = {transform: CSS.Transform.toString(transform), transition}

    return (
        <li ref={setNodeRef} style={style} className="bg-muted rounded-xl border border-border p-3 flex flex-wrap items-center gap-4">
            <button 
                type="button" 
                {...listeners} 
                {...attributes} 
                className="cursor-grab text-xl text-foreground/60"
                aria-label={`Drag to reorder ${shelf.name}`}
                >
                    ⠿
            </button>
            <span className="flex-1 font-semibold min-w-[100px]">{shelf.name}</span> ({shelf.bookCount} books)
            <input 
                type="text"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                className="border border-border rounded-lg px-3 py-1.5 bg-background w-full sm:w-56"
            />
            <button 
                type="button" 
                onClick={() => onRename(shelf.id, renameInput)} 
                className="bg-accent text-background rounded-full px-3 py-1.5 text-sm font-semibold min-w-0 cursor-pointer"
                >
                Rename
            </button>
            <div className="w-18 flex justify-end">
                <button 
                type="button" 
                onClick={() => onDelete(shelf.id)} 
                disabled={shelf.isDefault}
                className="border border-border rounded-full px-4 py-1.5 text-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                    Delete
                </button>
            </div>
        </li>
    )
}


export function ShelfList({initialShelves}: {initialShelves: ShelfWithCount[]}) {
    const [shelves, setShelves] = useState(initialShelves)
    const [shelfName, setShelfName] = useState("")
    const [isPending, startTransition] = useTransition()
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates
        })
    )
    

    function handleCreateShelf() {
        const name = shelfName.trim()
        if (!name) return

        startTransition(async () => {
            const result = await createShelfCheck(name)
            if (result && "error" in result) {
                setErrorMessage(result.error)
            } else {
                setErrorMessage(null)
                setShelves((prev) => [
                    ...prev, {
                        id: result.shelf.id, 
                        name: result.shelf.name, 
                        isDefault: false, 
                        position: prev.length, 
                        bookCount: 0
                    }
                ])
                setShelfName("")
            }
        })
    }

    function handleRenameShelf(shelfId: string, newName: string) {
        const trimmed = newName.trim()
        if (!trimmed) return

        startTransition(async () => {
            const result = await renameShelfCheck(shelfId, trimmed)
            if (!("error" in result)) {
                setErrorMessage(null)
                setShelves((prev) => prev.map((s) => (s.id === shelfId ? {...s, name: trimmed} : s)))
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleDeleteShelf(shelfId: string) {
        startTransition(async () => {
            const result = await deleteShelfCheck(shelfId)
            if (!("error" in result)) {
                setErrorMessage(null)
                setShelves((prev) => prev.filter((s) => s.id !== shelfId))
            } else {
                setErrorMessage(result.error)
            }
        })
    }

    function handleDragEnd(event: DragEndEvent) {
        const {active, over} = event
        if(!over || active.id === over.id) {
            return
        }
        const oldIndex = shelves.findIndex((s) => s.id === active.id)
        const newIndex = shelves.findIndex((s) => s.id === over.id)
        const reordered = arrayMove(shelves, oldIndex, newIndex)
        setShelves(reordered)

        startTransition(async () => {
            await reorderShelvesCheck(reordered.map((s) => s.id))
        })
    }

    return (
        <div>
            <div className="p-4 sm:p-10 max-w-4xl space-y-8 tracking-wider">
                <h1 className="text-4xl font-bold">My Shelves</h1>
                <div className="bg-muted rounded-xl border border-border px-6 py-4 space-y-3">
                    <label className="font-semibold "> 
                        <h2 className="text-3xl">Create New Shelf</h2>
                        <div className="flex flex-col sm:flex-row gap-3 sm:gap-6 sm:items-center mt-4">
                            <input 
                                type="text"
                                value={shelfName}
                                onChange={(e) => setShelfName(e.target.value)}
                                className="border border-border rounded-lg px-3 py-2 bg-background flex-1"
                                />
                            <button 
                                type="button"
                                disabled={isPending}
                                onClick={handleCreateShelf}
                                className="bg-accent text-background rounded-full px-5 py-2 font-semibold"
                                >
                                Create
                            </button>
                        </div>
                    </label>
                    
                    {errorMessage && <p role="alert">{errorMessage}</p>}
                </div>
                
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={shelves.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                        <ul className="space-y-3">
                            {shelves.map((shelf) => (

                                <SortableShelfRow key={shelf.id} shelf={shelf} onRename={handleRenameShelf} onDelete={handleDeleteShelf}/>
                            ))}
                        </ul>
                    </SortableContext>
                </DndContext>
            </div>
        </div>

    )
}
