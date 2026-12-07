import { Suspense } from "react";
import {connection } from "next/server"
import {auth} from "@/lib/auth"
import { getShelvesForUser, getBookCountsByShelf } from "@/lib/shelves";
import {ShelfList} from "./shelf-list"
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | My Shelves"}

async function ShelvesContent() {
    await connection()
    const session = await auth()
    if (!session?.user?.id) {
        return <p>You must be signed in to manage your shelves.</p>
    }

    const shelves = await getShelvesForUser(session.user.id)
    const counts = await getBookCountsByShelf(session.user.id)

    const shelvesWithCounts = shelves.map((shelf) => ({
        ...shelf,
        bookCount: counts.get(shelf.id) ?? 0
    }))

    return <ShelfList initialShelves={shelvesWithCounts} />
}

export default function ShelvesPage() {
    return (
        <div>
            <Suspense fallback={<p>Loading shelves...</p>}>
                <ShelvesContent />
            </Suspense>
        </div>
    )
}