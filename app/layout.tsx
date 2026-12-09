import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import Link from "next/link"
import { Sidebar } from "./sidebar";
import { Suspense } from "react";

const dyslexicFont = Atkinson_Hyperlegible_Mono({
  variable: "--font-dyslexic",
  subsets: ["latin"]
})

const defaultFont = Playfair_Display({
  variable: "--font-default-serif",
  subsets: ["latin"]
})

export const metadata: Metadata = {
  title: "Personal Reading List App",
};



export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${defaultFont.variable} ${dyslexicFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-row">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-accent focus:text-background focus:rounded-full focus:px-4 focus:py-2">
          Skip to content
        </a>
        <nav>
          <Suspense fallback={<Link href="/">Home</Link>}>
            <Sidebar />
          </Suspense>
        </nav>
        <main id="main-content" className="flex-1 min-w-0">
          {children}
        </main>
        
      </body>
    </html>
  );
}
