"use server"

import {auth} from "@/lib/auth"
import { addNoteToEntry, updateNote, deleteNote } from "@/lib/notes"

type AddNoteResult = {note: {id: string; content: string; createdAt: Date}} | {error: string}
type SimpleResult = {success: true} | {error: string}

export async function addNote(entryId: string, content: string):
    Promise<AddNoteResult> {
    const session = await auth()
    if(!session?.user?.id) {
        return {error: "Must be signed in to add notes."}
    }
    if (!content.trim()) {
        return {error: "Note cannot be empty."}
    }

    try {
        const note = await addNoteToEntry(session.user.id, entryId, content.trim())
        return {note: {id: note.id, content: note.content, createdAt: note.createdAt}}
    } catch (error) {
        console.error(error)
        return {error: "Failed to add note."}
    }
}

export async function editNote(noteId: string, content: string):
    Promise<SimpleResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to edit notes."}
    }
    if (!content.trim()) {
        return {error: "Note cannot be empty."}
    }

    try {
        await updateNote(session.user.id, noteId, content.trim())
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to edit note."}
    }
}

export async function removeNote(noteId: string): Promise<SimpleResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to remove notes."}
    }

    try {
        await deleteNote(session.user.id, noteId)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to remove note."}
    }
}