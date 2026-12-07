"use server"

import { signIn } from "@/lib/auth"
import { AuthError } from "next-auth"

export async function authenticate(formData: FormData) {
    try {
        const result = await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            redirect: false
        });

        if (!result || result.error) {
            return { error: "Invalid email or password."}
        }

        return { success: true};
    } catch (error) {
        if (error instanceof AuthError) {
            return {error: "Invalid email or password."}
        }
        throw error;
    }
}