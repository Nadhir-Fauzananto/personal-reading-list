import { Suspense } from "react";
import { ResetPasswordForm } from "./reset-password-form";
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | Reset Password"}

export default function ResetPasswordPage() {
    return(
        <div className="min-h-full flex items-center justify-center p-10 tracking-wider">
            <div className="bg-muted rounded-xl border border-border p-8 max-w-md w-full space-y-6">
                <h1 className="text-3xl font-bold text-center">Reset your password</h1>
                <Suspense fallback={<p>Loading...</p>}>
                    <ResetPasswordForm />
                </Suspense>
            </div>
        </div>
    )
}