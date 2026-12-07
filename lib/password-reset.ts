import crypto from 'crypto'
import {db} from "@/lib/db"

export async function createPasswordResetToken(email: string): Promise<string> {
    const passwordResetToken: string = crypto.randomBytes(32).toString("hex")
    await db
        .deleteFrom("VerificationToken")
        .where("identifier", "=", email)
        .execute()

    await db
        .insertInto("VerificationToken")
        .values({
            identifier: email,
            token: passwordResetToken,
            expires: new Date(Date.now() + 60 * 60 * 1000)
        })
        .execute()
    
    return passwordResetToken
}

export async function verifyAndConsumePasswordResetToken(token: string): Promise<string | null> {
    const row = await db
        .selectFrom("VerificationToken")
        .select(["identifier", "expires"])
        .where("token", "=", token)
        .executeTakeFirst()

    if (!row) {
        return null
    }

    await db
        .deleteFrom("VerificationToken")
        .where("token", "=", token)
        .execute()

    if (row.expires < new Date()) {
        return null
    }

    return row.identifier
}