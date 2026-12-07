"use server"

import {auth} from "@/lib/auth"
import { upsertGoal } from "@/lib/goals"
import {z} from "zod"

type SetGoalResult = {success: true} | {error: string}

const SetGoalSchema = z.object({
    targetBooks: z.coerce.number().int().positive().max(1000)
})

export async function setGoal(targetBooks: number): Promise<SetGoalResult> {
    const session = await auth()
    if (!session?.user?.id) {
        return {error: "Must be signed in to set a reading goal."}
    }

    const parsed = SetGoalSchema.safeParse({targetBooks})
    if (!parsed.success) {
        return {error: parsed.error.issues[0]?.message ?? "Invalid goal."}
    }

    const year = new Date().getFullYear()

    try {
        await upsertGoal({userId: session.user.id, year, targetBooks: parsed.data.targetBooks})
        return {success: true}
    } catch (error) {
        console.error(error)
        return {error: "Failed to save your reading goal."}
    }
}