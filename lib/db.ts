import { Kysely, PostgresDialect, Generated } from "kysely"
import { Pool } from "pg"

// Auth.js needs these
interface UserTable {
    id: Generated<string>;
    name: string | null;
    email: string;
    emailVerified: Date | null;
    image: string | null;
    passwordHash: string | null;
}

interface AccountTable {
    id: Generated<string>;
    userId: string;
    type: string;
    provider: string;
    providerAccountId: string;
    refresh_token: string | null;
    access_token: string | null;
    expires_at: number | null;
    token_type: string | null;
    scope: string | null;
    id_token: string | null;
    session_state: string | null;
}

interface SessionTable {
    id: Generated<string>;
    sessionToken: string;
    userId: string;
    expires: Date;
}

interface VerificationTokenTable {
    identifier: string;
    token: string;
    expires: Date;
}

// app-specific tables
interface BookTable {
    id: Generated<string>;
    externalId: string;
    source: string;
    title: string;
    authors: string[] | null;
    coverUrl: string | null;
    description: string | null;
    pageCount: number | null;
    isbn: string | null;
    publishedDate: string | null;
    publisher: string | null;
}

interface ReadingEntryTable {
    id: Generated<string>;
    userId: string;
    bookId: string;
    status: "PLANNED" | "READING" | "FINISHED";
    rating: number | null;
    reviewText: string | null;
    startedAt: Date | null;
    finishedAt: Date | null;
    createdAt: Generated<Date>;
    updatedAt: Generated<Date>;
    currentPage: number | null;
    progressUpdatedAt: Date | null;
    shelfId: string | null;
}

interface TagTable {
    id: Generated<string>;
    userId: string;
    name: string;
}

interface EntryTagTable {
    entryId: string;
    tagId: string;
}

interface NoteTable {
    id: Generated<string>;
    entryId: string;
    content: string;
    createdAt: Generated<Date>;
    updatedAt: Generated<Date>;
}

interface ReadingGoal {
    id: Generated<string>;
    userId: string;
    year: number;
    targetBooks: number;
    createdAt: Generated<Date>;
    updatedAt: Generated<Date>;
}

interface ShelfTable {
    id: Generated<string>;
    userId: string;
    name: string;
    isDefault: boolean;
    position: number;

}

export interface Database {
    User: UserTable;
    Account: AccountTable;
    Session: SessionTable;
    VerificationToken: VerificationTokenTable;
    Book: BookTable;
    ReadingEntry: ReadingEntryTable;
    Tag: TagTable;
    EntryTag: EntryTagTable;
    Note: NoteTable;
    ReadingGoal: ReadingGoal;
    Shelf: ShelfTable;
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

export const db = new Kysely<Database>({
    dialect: new PostgresDialect({pool})
})