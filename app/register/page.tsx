import Link from "next/link"
import { RegisterForm } from "./register-form"
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | Register"}

export default function RegisterPage() {
    const registrationOpen = process.env.ALLOW_REGISTRATION === "true"

    return (
        <div className="min-h-full flex items-center justify-center p-10">
            <div className="bg-muted rounded-xl border border-border p-8 max-w-md w-full space-y-6 tracking-wider">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Create an account</h1>
                    <p className="text-foreground/70 mt-1">Start tracking your reading list with an account.</p>
                </div>
            

            {registrationOpen ? (
                <RegisterForm />
            ) : (
                <p className="text-sm text-center text-foreground/70">This is a portfolio demo project - public registration is disabled.</p>
            )}

            <p className="text-sm text-center tracking-wider">
                <span>Already have an account? </span>
                <Link href="/login" className="text-accent font-semibold">Sign in</Link>
            </p>
        </div>
    </div>
    )
}