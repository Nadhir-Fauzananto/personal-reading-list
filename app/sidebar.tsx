import { Home, BookOpen, SquareLibrary, LayoutGrid, Search, LogIn, UserPlus, LogOut } from "lucide-react"
import Link from "next/link"
import {connection} from "next/server"
import { auth, signOut } from "@/lib/auth";
import {DyslexicToggle} from "./dyslexic-toggle"
import {MobileSidebarToggle} from "./mobile-sidebar-toggle"
import {ThemeToggle} from "./theme-toggle"

async function NavLinks() {
  await connection()
  const session = await auth()

  return (
    <>
      <Link href="/" className="flex items-center gap-2"><Home size={18}/>Home</Link>
      {session?.user ? (
      <>
        <Link href="/shelves" className="flex items-center gap-2"><SquareLibrary size={18} /> Shelves</Link>
        <Link href="/books" className="flex items-center gap-2"><BookOpen size={18}/>Books</Link>
        <Link href="/search" className="flex items-center gap-2"><Search size={18}/>Search</Link>
        <form action={async () => {
          "use server"
          await signOut({redirectTo: "/"})
        }}>
          <button type="submit" className="hover:cursor-pointer flex items-center gap-2"><LogOut size={18}/>Sign Out</button>
        </form>
        
      </>
      ) : (
        <>
          <Link href="/books" className="flex items-center gap-2"><BookOpen size={18}/>Books</Link>
          <Link href="/search" className="flex items-center gap-2"><Search size={18}/>Search</Link>
          <Link href="/login" className="flex items-center gap-2"><LogIn size={18}/>Sign In</Link>
          <Link href="/register" className="flex items-center gap-2"><UserPlus size={18}/>Register</Link>
        </>
      )}
    
    </>
  )
}

export async function Sidebar(){
    return (
      <MobileSidebarToggle>
        <aside className="w-52 shrink-0 bg-muted border-r border-border flex flex-col justify-between p-6 h-full">
            <div>
                <div className="flex flex-col gap-6"><NavLinks/></div>
            </div>
            <div>
              <div className="hover:cursor-pointer flex items-center gap-2"><DyslexicToggle /></div>
              <div className="hover:cursor-pointer flex items-center gap-2 mt-2"><ThemeToggle /></div>
            </div>
        </aside>
      </MobileSidebarToggle>
    )
}