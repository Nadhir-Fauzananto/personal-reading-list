"use client"

import {useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { resetPassword } from "@/lib/actions/password-reset"

export function ResetPasswordForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const token = searchParams.get("token") ?? ""
    const [error, setError] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleSubmit(formData: FormData) {
        setError(null)
        startTransition(async () => {
            const result = await resetPassword(formData)
            if ("error" in result) {
                setError(result.error)
            } else {
                router.push("/login")
            }
        })
    }

    return (
        <form action={handleSubmit} className="space-y-4">
            <input type="hidden" name="token" value={token}/>
            <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                    New password
                    <input 
                        id="password" 
                        name="password" 
                        type="password" 
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full my-2"
                        />
                </label>
            </div>
            <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
                    Confirm password
                    <input 
                        id="confirmPassword" 
                        name="confirmPassword" 
                        type="password" 
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full my-2"
                    />
                    
                </label>
            </div>

            {error && <p className="text-accent text-sm" role="alert">{error}</p>}

            <button 
                type="submit" 
                disabled={isPending}
                className="w-full bg-accent text-background rounded-full px-4 py-2 font-semibold cursor-pointer"
                >
                {isPending ? "Resetting..." : "Reset password"}
            </button>
        </form>
    )
}