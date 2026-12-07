"use server"

import { auth } from "@/lib/auth"
import {
    createShelf, 
    renameShelf, 
    deleteShelf, 
    moveBookToShelf, 
    reorderShelves, 
} from "@/lib/shelves"

type ShelfActionResult = {shelf: {id: string; name: string}} | {error: string}
type ShelfStatusResult = {success: true} | {error: string}

export async function createShelfCheck(name: string): Promise<ShelfActionResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to create a shelf."}
    }
    if (!name.trim()) {
        return{error: "Shelf name cannot be empty."}
    }

    try {
        const shelf = await createShelf(session.user.id, name)
        return{shelf: {id: shelf.id, name: shelf.name}}
    } catch (error) {
        console.error(error)
        return {error: "Failed to create a shelf."}
    }
}

export async function renameShelfCheck(shelfId: string, name: string): Promise<ShelfStatusResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to rename a shelf."}
    }
    if (!name.trim()) {
        return{error: "Shelf name cannot be empty."}
    }

    try {
        await renameShelf(session.user.id, shelfId, name)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to rename the selected shelf."}
    }
}

export async function deleteShelfCheck(shelfId: string): Promise<ShelfStatusResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to delete a shelf."}
    }

    try {
        await deleteShelf(session.user.id, shelfId)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to delete the selected shelf."}
    }
}

export async function moveBookToShelfCheck(entryId: string, shelfId: string | null): Promise<ShelfStatusResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to edit a shelf."}
    }

    try {
        await moveBookToShelf(session.user.id, entryId, shelfId)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to edit the selected shelf."}
    }
}

export async function reorderShelvesCheck(orderedShelfIds: string[]): Promise<ShelfStatusResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to edit a shelf."}
    }

    try {
        await reorderShelves(session.user.id, orderedShelfIds)
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to edit the selected shelf."}
    }
}
