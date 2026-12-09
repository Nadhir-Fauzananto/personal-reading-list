import { Suspense } from "react"
import Link from "next/link"
import { connection } from "next/server"
import { auth } from "@/lib/auth"
import {redirect} from "next/navigation"
import { Metadata } from "next"
import { BookCoverSlideShow } from "./book-cover-slideshow"

export const metadata: Metadata = {title: "Bookshelf | Home"}

async function HeroCta() {
  await connection()
  const session = await auth()

  if(session?.user) {
    redirect("/dashboard")
  }

  return (
    <div className="tracking-wider mt-10">
      <div className="flex gap-4 items-center my-4 mb-8">
        <Link href="/register" className="bg-accent text-background rounded-full px-6 py-3 font-semibold">Register</Link>
        <Link href="/books" className="bg-muted border border-border rounded-full px-6 py-3">Try as Guest</Link>
        <Link href="/login" className="px-2">Sign in</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <p className="text-lg bg-muted rounded-xl p-5 border border-border"><strong>Search & add in seconds</strong> - powered by Google Books, add any title to your list with one click.</p>
        <p className="text-lg bg-muted rounded-xl p-5 border border-border"><strong>Track your reading</strong> - statuses, ratings and reviews for every book.</p>
        <p className="text-lg bg-muted rounded-xl p-5 border border-border"><strong>Organise your way</strong> - tags and personal notes</p>
        <p className="text-lg bg-muted rounded-xl p-5 border border-border"><strong>Try before signing up</strong> - explore a full demo library, no account needed.</p>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <main className="p-10 max-w-6xl space-y-8 tracking-wider">
      <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-10 space-y-8 lg:space-y-0">
        <div className="space-y-8">
          <h1 className="text-5xl font-bold">Your library, neatly organised</h1>
          <p className="text-3xl text-foreground/80 max-w-2xl">
            Track what you&apos;re reading, rate and review books, 
            organise your list with tags and write down notes as you read.
          </p>
          <Suspense fallback={<p>Loading...</p>}>
            <HeroCta />
          </Suspense>
        </div>
        <div className="lg:justify-self-end">
          <BookCoverSlideShow visibleCount={2}/>
        </div>
      </div>
    </main>
  )
}