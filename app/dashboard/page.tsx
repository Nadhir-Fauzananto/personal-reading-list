import { Suspense } from "react"
import Link from "next/link"
import { connection } from "next/server"
import { auth } from "@/lib/auth"
import { getDashboardStats } from "@/lib/stats"
import {getGoal, getBooksFinishedInYear} from "@/lib/goals"
import {setGoal} from "@/lib/actions/goals"
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | Dashboard"}

function computeGoalPaceLabel(targetBooks: number, booksFinished: number, year: number): string {
    const startOfYear = new Date(year, 0, 1)
    const startOfNextYear = new Date(year + 1, 0, 1)
    const daysInYear = (startOfNextYear.getTime() - startOfYear.getTime()) / 86_400_000
    const dayOfYear = Math.min(daysInYear, (Date.now() - startOfYear.getTime()) / 86_400_000)
    const expected = targetBooks * (dayOfYear / daysInYear)

    if (booksFinished >= targetBooks) {
        return "Goal complete!"
    }
    if (booksFinished >= expected) {
        return "Ahead of pace."
    }
    if (booksFinished >= expected - 1) {
        return "On pace."
    }
    return "Behind the pace."
}

function GoalProgress({
    goal,
    booksFinished,
    year
}: {
    goal: {targetBooks: number};
    booksFinished: number;
    year: number
}) {
    const percent = Math.min(100, Math.round((booksFinished / goal.targetBooks) * 100))
    const paceLabel = computeGoalPaceLabel(goal.targetBooks, booksFinished, year)

    return (
        <div>
            <p>{booksFinished} of {goal.targetBooks} books read in {year} ({percent}%)</p>
            <progress value={booksFinished} max={goal.targetBooks} className="w-full h-3 rounded-full appearance-none [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:bg-accent [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accent [&::-moz-progress-bar]:rounded-full"/>
            <p>{paceLabel}</p>
        </div>
    )
}

async function DashboardStats() {
    await connection()
    const session = await auth()
    if (!session?.user?.id) {
        return <p>You must be signed in to view your dashboard.</p>
    }

    const stats = await getDashboardStats(session.user.id)
    const year = new Date().getFullYear()
    const goal = await getGoal({userId: session.user.id, year})
    const booksFinished = await getBooksFinishedInYear({userId: session.user.id, year})

    return (
        <>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-muted rounded-xl p-5 border border-border text-center flex flex-col items-center justify-center">
                <p className="text-3xl font-bold">{stats.totalBooks}</p>
                <p className="text-sm text-foreground/70">Total books</p>
            </div>
            <div className="bg-muted rounded-xl p-5 border border-border text-center flex flex-col items-center justify-center">
                <p className="text-3xl font-bold">{stats.countsByStatus.PLANNED}</p>
                <p className="text-sm text-foreground/70">Planned</p>
            </div>
            <div className="bg-muted rounded-xl p-5 border border-border text-center flex flex-col items-center justify-center">
                <p className="text-3xl font-bold">{stats.countsByStatus.READING}</p>
                <p className="text-sm text-foreground/70">Currently reading</p>
            </div>
            <div className="bg-muted rounded-xl p-5 border border-border text-center flex flex-col items-center justify-center">
                <p className="text-3xl font-bold">{stats.countsByStatus.FINISHED}</p>
                <p className="text-sm text-foreground/70">Finished</p>
            </div>
            <div className="bg-muted rounded-xl p-5 border border-border text-center flex flex-col items-center justify-center">
                <p className={stats.averageRating !== null ? "text-3xl font-bold" : "text-xl font-bold"}>{stats.averageRating !== null ? stats.averageRating.toFixed(1): "No ratings yet."}</p>
                <p className="text-sm text-foreground/70">Average rating</p>
            </div>
            <div className="bg-muted rounded-xl p-5 border border-border text-center flex flex-col items-center justify-center">
                <p className="text-3xl font-bold">{stats.totalPagesRead}</p>
                <p className="text-sm text-foreground/70">Total pages read (finished books)</p>
            </div>
        </div>
        <section className="bg-muted rounded-xl p-6 border border-border space-y-4">
            <h2 className="text-2xl font-semibold">Reading Goal {year}</h2>
            {goal ? (
                <GoalProgress goal={goal} booksFinished={booksFinished} year={year}/>
            ) : (
                <p>No reading goal set yet for {year}</p>
            )}
            <form action={async (formData: FormData) => {
                "use server"
                await setGoal(Number(formData.get("targetBooks")))
            }}>
                <label>
                    Books to read in {year}:
                    <input 
                        type="number" 
                        name="targetBooks" 
                        min={1} 
                        defaultValue={goal?.targetBooks} 
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background my-2 mx-4"
                        />
                </label>
                <button 
                    type="submit"
                    className="bg-accent text-background rounded-full px-6 py-2 font-semibold"
                    >{goal ? "Update Goal": "Set Goal"}</button>
            </form>
        </section>
        </>
    )
}

export default function DashboardPage() {
    return (
        <div className="p-10 max-w-5xl space-y-8 tracking-wider">
            <h1 className="text-4xl font-bold">Dashboard</h1>
            <nav className="flex gap-4">
                <Link href="/books" className="bg-muted border border-border rounded-full px-4 py-2">My Reading List</Link>
                <Link href="/search" className="bg-muted border border-border rounded-full px-4 py-2">Search Books</Link>
            </nav>
            <Suspense fallback={<p>Loading your stats...</p>}>
                <DashboardStats />
            </Suspense>
        </div>
    )
}