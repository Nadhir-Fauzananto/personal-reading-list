# Bookshelf — Personal Reading List

A full-stack reading-list tracker built with Next.js (App Router), Postgres, and NextAuth. Search for books, organize them onto custom shelves, track reading progress, rate and review what you've read, and keep notes and tags — all backed by a real database, with a guest mode so visitors can explore without creating an account.

Built as a portfolio project. See `core-requirements.md` and `technical-requirements.md` for the original feature spec, and `dev-journal.txt` for a detailed, session-by-session build log.

## Features

- **Book search** via the Google Books API, with add/remove-to-library in a single action
- **Shelf management** — default (Planned / Currently Reading / Finished) and custom user-defined shelves, with drag-and-drop reordering (mouse and keyboard)
- **Reading progress** tracking with a visual progress bar, automatic "mark as finished" prompt at 100%
- **Ratings, reviews, notes, and tags** per book
- **Dashboard** with library stats (totals by status, average rating, pages read) and a yearly reading goal with pace tracking
- **Guest mode** — a read-only sample library for visitors who aren't signed in
- **Authentication** via email/password (Credentials) or GitHub OAuth, with a full forgot/reset-password flow (email delivery via Resend)
- **Responsive design** verified at both desktop and mobile/tablet widths
- **Accessibility** — keyboard-operable drag-and-drop, screen-reader-friendly labels and live-region error messages, a focus-trapped mobile navigation drawer, skip-to-content link
- **Dark mode** and a dyslexia-friendly font toggle, both persisted per device

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, Server Actions)
- [Postgres](https://www.postgresql.org/) via [Kysely](https://kysely.dev/) (type-safe SQL query builder, not an ORM)
- [NextAuth (Auth.js) v5](https://authjs.dev/) — Credentials + GitHub providers
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Zod](https://zod.dev/) for validation
- [dnd-kit](https://dndkit.com/) for drag-and-drop shelf reordering
- [Resend](https://resend.com/) for transactional email (password reset)
- [Vitest](https://vitest.dev/) for unit tests, [Playwright](https://playwright.dev/) for end-to-end tests

## Local development

### Prerequisites

- Node.js 22+
- Docker (for Postgres)

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start Postgres:
   ```bash
   docker compose up -d
   ```
3. Copy `.env.example` to `.env` and fill in the values (see below).
4. Run migrations:
   ```bash
   npm run db:migrate
   ```
5. Start the dev server:
   ```bash
   npm run dev
   ```

### Environment variables

See `.env.example` for the full list. You'll need:

- `DATABASE_URL` — Postgres connection string
- `NEXTAUTH_SECRET` / `AUTH_SECRET` — a random 32-byte string (`openssl rand -base64 32`)
- `NEXTAUTH_URL` — your app's base URL
- `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` — GitHub OAuth App credentials (optional, for GitHub sign-in)
- `ALLOW_REGISTRATION` / `OWNER_EMAIL` — portfolio-demo registration gate (set `ALLOW_REGISTRATION=false` once your one real account exists)
- `GOOGLE_BOOKS_API_KEY` — for book search
- `RESEND_API_KEY` — for password-reset emails

## Testing

- Unit tests (Vitest): `npm run test` / `npm run test:watch`
- End-to-end tests (Playwright): `npm run test:e2e` — runs against a dedicated test database (see `.env.test`) on a separate port and build directory so it never collides with a locally running dev server

## Deployment

Intended for Neon (Postgres) + Vercel. Run `npm run db:migrate` against the production `DATABASE_URL` before first deploy, and make sure `ALLOW_REGISTRATION` is set appropriately.
