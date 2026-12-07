"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { authenticate } from "@/lib/actions/login"

export function LoginForm() {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleSubmit(formData: FormData) {
        setError(null)
        startTransition(async () => {
            const result = await authenticate(formData)
            if (result?.error) {
                setError(result.error)
            } else {
                router.push("/books")
                router.refresh()
            }
        })
    }

    return (
        <form action={handleSubmit} className="space-y-4 tracking-wider">
            <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email
                </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full"
                    />
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                    Password
                </label>
                    <input 
                        id="password"
                        name="password"
                        type="password"
                        required   
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full" 
                    />

            </div>

            {error && <p className="text-accent text-sm" role="alert">{error}</p>}

            <button
                type="submit"
                disabled={isPending}
                className="w-full bg-accent text-background rounded-full px-4 py-2 font-semibold cursor-pointer"
            >
                {isPending ? "Signing in..." : "Sign in"}
            </button>
        </form>
    )
}