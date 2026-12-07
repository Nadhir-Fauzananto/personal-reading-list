import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | Forgot Password"}

export default function ForgotPasswordPage() {
    return (
        <div className="min-h-full flex items-center justify-center p-10 tracking-wider">
            <div className="bg-muted rounded-xl border border-border p-8 max-w-md w-full space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Forgot your password?</h1>
                    <p className="text-foreground/70 mt-1">Enter your email and we&apos;ll send you a reset link.</p>
                </div>    
                    <ForgotPasswordForm />
                    <p className="text-sm text-center">
                        Remembered your password?{" "}
                        <Link href="/login" className="text-accent font-semibold">Sign in</Link>
                    </p>
                </div>
        </div>
    )
}