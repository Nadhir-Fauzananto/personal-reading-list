import {SearchClient}  from "./search-client"
import { auth } from "@/lib/auth"
import { Suspense } from "react"
import { connection } from "next/server"
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | Search"}

async function SearchContent() {
    await connection()
    const session = await auth()
    return (
        <>
            {!session?.user && 
            <p className="text-sm text-foreground/70">Browsing as a guest - sign in to build your library.</p>}
            <SearchClient isGuest={!session?.user} />
        </>
    )
}

export default async function SearchPage() {
    return (
        <div className="p-4 sm:p-10 max-w-4xl space-y-6 tracking-wider">
            <h1 className="text-4xl font-bold">Search for books</h1>
            <Suspense fallback={<p>Loading...</p>}>
                <SearchContent />
            </Suspense>
        </div>
    )
}