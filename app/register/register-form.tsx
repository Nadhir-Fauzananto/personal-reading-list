"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { registerUser } from "@/lib/actions/register"

export function RegisterForm() {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleSubmit(formData: FormData) {
        setError(null)
        startTransition(async () => {
            const result = await registerUser(formData)
            if (result?.error) {
                setError(result.error)
            } else {
                router.push("/login")
            }
        });
    }

    return (
        <form action={handleSubmit}>
            <div>
                <label htmlFor="name" className="block text-sm font-medium my-2.5 tracking-wider">
                    Name
                </label>
                    <input 
                        id="name" 
                        name="name" 
                        type="text" 
                        required 
                        placeholder="John Doe"
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full"/>
            </div>
            <div>
                <label htmlFor="email" className="block text-sm font-medium my-2.5 tracking-wider">
                    Email
                </label>
                    <input 
                        id="email"
                        name="email"
                        type="email"
                        required
                        placeholder="my.email@example.com"
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full"/>
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-medium my-2.5 tracking-wider">
                       Password
                </label>
                    <input 
                        id="password"
                        name="password"
                        type="password"
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full"/>
            </div>
            <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium my-2.5 tracking-wider">
                    Confirm Password
                </label>
                    <input 
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full"/>
                    
            </div>

            {error && <p className="text-accent text-sm tracking-wider" role="alert">{error}</p>}

            <button 
                type="submit" 
                disabled={isPending}
                className="w-full bg-accent text-background rounded-full px-4 py-2 font-semibold cursor-pointer mt-4 tracking-wider"
                >
                {isPending ? "Creating Account": "Create Account"}
            </button>
        </form>
    )
}