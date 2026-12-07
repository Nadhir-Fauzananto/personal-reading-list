"use client"
import { useEffect, useState } from "react"
import {Accessibility} from "lucide-react"

export function DyslexicToggle() {
    const [enabled, setEnabled] = useState(false)

    
    useEffect(() => {
        const stored = localStorage.getItem("dyslexicMode") === "true"
        // localStorage (a browser-only API) requires reading it after mount; this
        // is the one-time initial sync, not a reactive loop.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setEnabled(stored)
        document.documentElement.classList.toggle("dyslexic-mode", stored)
    }, [])

    function toggle() {
        const next = !enabled
        setEnabled(next)
        localStorage.setItem("dyslexicMode", String(next))
        document.documentElement.classList.toggle("dyslexic-mode", next)
    }

    return (
        <button onClick={toggle} aria-pressed={enabled} className="hover:cursor-pointer flex items-center gap-2">
            <Accessibility size={18}/>
            {enabled ? "Dyslexic font: On" : "Dyslexic font: off"}
        </button>
    )
}