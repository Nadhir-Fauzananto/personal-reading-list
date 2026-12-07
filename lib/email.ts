import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
    const resetEmail = await resend.emails.send({
        from: "onboarding@resend.dev",
        to: email,
        subject: "Reset your password",
        html:   `<p>Click the link below to reset your password. This link expires in 1 hour.</p>
                 <p><a href="${resetUrl}">${resetUrl}</a></p>`
    })

    console.log(resetEmail)
}