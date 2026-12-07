"use server"

import {z} from "zod"
import { db } from "@/lib/db"
import { hashPassword } from "@/lib/password"
import { createPasswordResetToken, verifyAndConsumePasswordResetToken } from "@/lib/password-reset"
import { sendPasswordResetEmail } from "@/lib/email"

const requestResetSchema = z.object({
    email: z.string().email()
})

export async function requestPasswordReset(formData: FormData) {
    const parsed = requestResetSchema.safeParse({email: formData.get("email")})
    const genericResult = {message: "A reset link has been sent to the registered email."}

    if (!parsed.success) {
        return genericResult
    }

    const user = await db
        .selectFrom("User")
        .select("id")
        .where("email", "=", parsed.data.email)
        .executeTakeFirst()

    if (user) {
        const token = await createPasswordResetToken(parsed.data.email)
        const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password?token=${token}`
        await sendPasswordResetEmail(parsed.data.email, resetUrl)
    }

    return genericResult
}

const ResetPasswordSchema = z.object({
    token: z.string().min(1),
    password: z.string().min(8).max(100),
    confirmPassword: z.string().min(8).max(100),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Password does not match",
    path: ["confirmPassword"]
})

type ResetPasswordResult = {success: true} | {error: string}

export async function resetPassword(formData: FormData): Promise<ResetPasswordResult> {
    const parsed = ResetPasswordSchema.safeParse({
        token: formData.get("token"),
        password: formData.get("password"),
        confirmPassword: formData.get("confirmPassword")
    })

    if (!parsed.success) {
        return {error: parsed.error.issues[0]?.message ?? "Invalid input"}
    }

    const email = await verifyAndConsumePasswordResetToken(parsed.data.token)
    if (!email) {
        return {error: "This reset link is invalid or has expired"}
    }

    const passwordHash = await hashPassword(parsed.data.password)
    await db
        .updateTable("User")
        .set({passwordHash})
        .where("email", "=", email)
        .execute()

    return {success: true}
}