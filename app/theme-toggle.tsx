"use client"

import { useEffect, useState } from "react"
import {Moon, Sun} from "lucide-react"

export function ThemeToggle() {
    const [isDark, setIsDark] = useState(false)

    useEffect(() => {
        const stored = localStorage.getItem("darkMode")
        const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
        const dark = stored !== null ? stored === "true" : systemPrefersDark
        // one-time initial sync with browser-only APIs (localStorage/matchMedia), not a reactive loop
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsDark(dark)
        if (stored !== null) {
            document.documentElement.classList.toggle("dark-mode", dark)
            document.documentElement.classList.toggle("light-mode", !dark)
        }
    }, [])

    function toggle() {
        const next = !isDark
        setIsDark(next)
        localStorage.setItem("darkMode", String(next))
        document.documentElement.classList.toggle("dark-mode", next)
        document.documentElement.classList.toggle("light-mode", !next)
    }

    return (
        <button onClick={toggle} aria-pressed={isDark} className="hover:cursor-pointer flex items-center gap-2">
            {isDark ? <Moon size={18}/> : <Sun size={18}/>}
            {isDark ? "Dark mode: On" : "Dark mode: Off"}
        </button>
    )
}