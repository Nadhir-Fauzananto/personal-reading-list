"use server"

import { db } from "@/lib/db"
import { hashPassword } from "@/lib/password"
import { z } from "zod"

const RegisterSchema = z.object({
    name: z.string().min(1).max(100),
    email: z.string().email(),
    password: z.string().min(8).max(100),
    confirmPassword: z.string().min(8).max(100)
})
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"]
    });

export async function seedShelves(userId: string) {
    await db
        .insertInto("Shelf")
        .values([
            {userId, name: "Planned", isDefault: true, position: 0},
            {userId, name: "Currently Reading", isDefault: true, position: 1},
            {userId, name: "Finished", isDefault: true, position: 2}
        ])
        .execute()
}

export async function registerUser(formData: FormData) {
    if (process.env.ALLOW_REGISTRATION !== "true") {
        return {error: "This is only a portfolio demo project - public registration is disabled."}
    }

    const parsed = RegisterSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
        confirmPassword: formData.get("confirmPassword")
    });

    if (!parsed.success) {
        return {error: parsed.error.issues[0]?.message ?? "Invalid input"};
    }

    const { name, email, password } = parsed.data;

    const existing = await db
        .selectFrom("User")
        .select("id")
        .where("email", "=", email)
        .executeTakeFirst();
    
    if (existing) {
        return { error: "An account with this email already exists."};
    }

    const passwordHash = await hashPassword(password);

    const newUser = await db
        .insertInto("User")
        .values({ 
            name, 
            email, 
            passwordHash, 
            emailVerified: null, 
            image: null})
        .returningAll()
        .executeTakeFirstOrThrow()

    await seedShelves(newUser.id)

    return { success: true };
}

