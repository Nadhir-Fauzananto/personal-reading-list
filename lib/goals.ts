import { db } from "@/lib/db"
import {sql} from "kysely"

export async function getGoal({userId, year}: {userId: string; year: number}) {
    return db
        .selectFrom("ReadingGoal")
        .selectAll()
        .where("ReadingGoal.userId", "=", userId)
        .where("ReadingGoal.year", "=", year)
        .executeTakeFirst()
}

export async function upsertGoal({userId, year, targetBooks}: {userId: string; year: number; targetBooks: number}) {
    return db
        .insertInto("ReadingGoal")
        .values({
            userId,
            year,
            targetBooks})
        .onConflict((oc) => oc.columns(["userId", "year"]).doUpdateSet({targetBooks, updatedAt: new Date()}))
        .execute()
}

export async function getBooksFinishedInYear({userId, year}: {userId: string; year: number}) {
    const result = await db
        .selectFrom("ReadingEntry")
        .select(db.fn.countAll().as("count"))
        .where("userId", "=", userId)
        .where("status", "=", "FINISHED")
        .where(sql`extract(year from "finishedAt")`, "=", year)
        .executeTakeFirst()
    
    return Number(result?.count ?? 0)
}