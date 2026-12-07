import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import { Kysely } from "kysely"
import { KyselyAdapter, type Database as AuthDatabase } from "@auth/kysely-adapter"
import { db } from "@/lib/db"
import { verifyPassword } from "@/lib/password"
import { seedShelves } from "@/lib/shelves"

// the "Database" type intentionally models "id" / "createdAt" / "updatedAt" as
// "Generated<T>" so app code (e.g. register.ts) can omit them on insert and let
// Postgres apply the column default. 
//
// @auth/kysely-adapter's own "Database" type expects plain, non-generated field types 
// (matching Auth.js's "AdapterUser", "AdapterAccount", etc.), so the two types are structurally 
// incompatible even though the actual table/column shapes in Postgres match exactly. 
//
// This only affects compile-time checking. No changes on runtime behavior.
export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: KyselyAdapter(db as unknown as Kysely<AuthDatabase>),
    session: {strategy: "jwt"},
    providers: [
        GitHub,
        Credentials({
            credentials: {
                email: { label: "Email", type: "email"},
                password: {label: "Password", type: "password"},
            },
            authorize: async (credentials) => {
                const email = credentials?.email as string | undefined;
                const password = credentials?.password as string | undefined;
                if (!email || !password) {
                    return null
                }

                const user = await db
                    .selectFrom("User")
                    .selectAll()
                    .where("email", "=", email)
                    .executeTakeFirst();

                if (!user?.passwordHash) {
                    return null
                }

                const valid = await verifyPassword(password, user.passwordHash);
                if (!valid) {
                    return null
                }

                return { 
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    image: user.image
                }
            }
        })
    ],
    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === "github") {
                return user.email === process.env.OWNER_EMAIL;
            }
            return true
        },
        async jwt({ token, user }) {
            if (user) {
                token.sub = user.id
                
            }
        return token
        },
        async session({ session, token }) {
            if (session.user && token.sub) {
                session.user.id = token.sub
                
            }
        return session
        }
    },
    events: {
        async createUser({ user }) {
            if (user.id) {
                await seedShelves(user.id)
            }
        }
    },
    pages: {
        signIn: "/login"
    }
})