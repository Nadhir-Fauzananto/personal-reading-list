"use client"

import { useEffect, useState } from "react"
import { ChevronUp, ChevronDown, Pause, Play } from "lucide-react"
import sampleBooks from "@/sample-books.json"

interface SlideshowBook{
    title: string
    coverUrl: string | null
}

const INTERVAL_MS = 2000

function getVisibleBooks(startIndex: number, books: SlideshowBook[], visibleCount: number) {
    return Array.from({length: visibleCount}, (_, i) => 
        books[(startIndex + i) % books.length]
    )
}

export function BookCoverSlideShow({
    books = sampleBooks,
    visibleCount = 5
}: {
    books?: SlideshowBook[]
    visibleCount?: number}) {
    const [startIndex, setStartIndex] = useState(0)
    const [manuallyPaused, setManuallyPaused] = useState(false)
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
    const [isHovering, setIsHovering] = useState(false)
    const [isFocusWithin, setIsFocusWithin] = useState(false)

    const isPaused = manuallyPaused || prefersReducedMotion || isHovering || isFocusWithin

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPrefersReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    }, [])

    useEffect(() => {
        if (isPaused) return
        const id = setInterval(() => {
            setStartIndex((prev) => (prev + 1) % books.length)         
        }, INTERVAL_MS)
        return () => clearInterval(id)
    }, [isPaused, books.length])

    function goPrev() {
        setStartIndex((prev) => ((prev - 1 + books.length) % books.length))
    }

    function goNext() {
        setStartIndex((prev) => (prev +1) % books.length)
    }

    const visibleBooks = getVisibleBooks(startIndex, books, visibleCount)

    return (
        <div 
            className="space-y-5"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onFocus={() => setIsFocusWithin(true)}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setIsFocusWithin(false)
                }
            }}
        >
            <div className="flex items-center justify-around">
                <p className="flex text-sm font-semibold text-foreground/70">From the sample library</p>
                <button
                    type="button"
                    onClick={() => setManuallyPaused((prev) => !prev)}
                    aria-label={manuallyPaused ? "Resume slideshow" : "Pause slideshow"}
                    className="text-foreground/60 hover:text-foreground cursor-pointer"
                >
                    {manuallyPaused ? <Play size={16}/> : <Pause size={16}/>}
                </button>
            </div>

            <div className="flex flex-row lg:flex-col items-center gap-2">
                <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous book"
                    className="shrink-0 bg-muted border border-border rounded-full p-1.5 cursor-pointer"
                >
                    <ChevronUp size={16} className="-rotate-90 lg:rotate-0"/>
                </button>
                    {/* aria-live="off" otherwise it will anounce a book title every 2s, which would be annoying */}
                <div aria-live="off" className="flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-hidden min-w-0">
                    {visibleBooks.map((book, i) => (
                        <div 
                            key={`${startIndex}-${i}`} 
                            className={`shrink-0 w-24 lg:w-50 space-y-1 transition-opacity ease-in-out duration-500 mt-2 ${i >= 3 ? "hidden lg:block" : ""}`}>
                            {book.coverUrl ? (
                                <img 
                                    src={book.coverUrl}
                                    alt={`Cover of ${book.title}`}
                                    className="w-24 h-36 lg:w-50 lg:h-70 object-cover rounded-lg border-border"
                                />
                            ) : (
                                <div className="w-24 h-36 lg:w-50 lg:h-70 rounded-lg bg-muted border border-border flex items-center ease-in-out justify-center mt-2"> 
                                    {book.title}
                                </div>
                            )}
                            <p className="text-xs text-foreground/70 truncate" title={book.title}>{book.title}</p>
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next book"
                    className="shrink-0 bg-muted border border-border rounded-full p-1.5 cursor-pointer"
                >
                    <ChevronDown size={16} className="-rotate-90 lg:rotate-0"/>
                </button>
            </div>
        </div>
    )
}