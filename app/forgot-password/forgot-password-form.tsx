"use client"

import { useState, useTransition } from "react"
import { requestPasswordReset } from "@/lib/actions/password-reset"

export function ForgotPasswordForm() {
    const [message, setMessage] = useState<string | null>(null)
    const [isPending, startTransition] = useTransition()

    function handleSubmit(formData: FormData) {
        startTransition(async () => {
            const result = await requestPasswordReset(formData)
            setMessage(result.message)
        })
    }

    return (
        <form action={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email
                    <input 
                        id="email" 
                        name="email" 
                        type="email" 
                        required
                        className="border border-border rounded-lg px-3 py-2 bg-background w-full my-2"    
                    /> 
                </label>
            </div>

            {message && <p className="text-sm text-foreground/70"  role="alert">{message}</p>}
        
            <button 
                type="submit" 
                disabled={isPending}
                className="w-full bg-accent text-background rounded-full px-4 py-2 font-semibold cursor-pointer"    
            >
                {isPending ? "Sending..." : "Send reset link"}
            </button>
        </form>
    )
}