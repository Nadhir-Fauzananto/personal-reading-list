import Link from "next/link"
import { signIn } from "@/lib/auth"
import { LoginForm } from "./login-form"
import { Metadata } from "next"

export const metadata: Metadata = {title: "Bookshelf | Sign In"}

export default function LoginPage() {
    return (
        <div className="min-h-full flex items-center justify-center p-10 tracking-wider">
            <div className="bg-muted rounded-xl border border-border p-8 max-w-md w-full space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Welcome Back</h1>
                    <p className="text-foreground/70 mt-1">Sign in to your account</p>
                </div>

            <LoginForm />

            <div className="flex items-center gap-3">
                <span className="flex-1 border-t border-border" />
                <span className="text-sm text-foreground/60">Or continue with</span>
                <span className="flex-1 border-t border-border" />
            </div>

            <form
                action={async () => {
                    "use server"
                    await signIn("github", { redirectTo: "/books"})
                }}>
                <button 
                    type="submit"
                    className="w-full border border-border rounded-full px-4 py-2 font-semibold cursor-pointer"
                    >GitHub</button>
            </form>

            <p className="text-sm text-center">Don&apos;t have an account?{" "}
                <Link href="/register" className="text-accent font-semibold">Sign up</Link>
            </p>
            <p className="text-sm text-center">
                <Link href="/forgot-password">Forgot password?</Link>
            </p>
        </div>
    </div>
        
    )
}