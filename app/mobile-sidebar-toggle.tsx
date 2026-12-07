"use client"

import { useState, useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import {Menu, X} from "lucide-react"

export function MobileSidebarToggle({children}: {children: React.ReactNode}) {
    const [isOpen, setIsOpen] = useState(false)
    const pathname= usePathname()

    const previousIsOpenRef = useRef(isOpen)

    const openButtonRef = useRef<HTMLButtonElement>(null)
    const closeButtonRef = useRef<HTMLButtonElement>(null)
    const drawerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // closing the drawer in response to a route change (an external signal
        // from the router) is a one-time sync, not a reactive loop
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsOpen(false)
    }, [pathname])

    useEffect(() => {
        if (previousIsOpenRef.current === isOpen) return
        previousIsOpenRef.current = isOpen

        if(isOpen) {
            closeButtonRef.current?.focus()
        } else {
            openButtonRef.current?.focus()
        }
    }, [isOpen])

    useEffect(() => {
        if (!isOpen) return
        function handleKeyDown(e: KeyboardEvent) {
            if(e.key === "Escape") {
                setIsOpen(false)
            }
        }
        document.addEventListener("keydown", handleKeyDown)
        return () => document.removeEventListener("keydown", handleKeyDown)
    }, [isOpen])

    useEffect(() => {
        if (!isOpen || !drawerRef.current) return
        function handleTabTrap(e: KeyboardEvent) {
            if (e.key !=="Tab") return
            const focusable = drawerRef.current!.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
            )
            if (focusable.length === 0) return
            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault()
                last.focus()
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault()
                first.focus()
            }
        }
        document.addEventListener("keydown", handleTabTrap)
        return () => document.removeEventListener("keydown", handleTabTrap)
    }, [isOpen])

    return (
        <>
            <button
                ref={openButtonRef}
                onClick={() => setIsOpen(true)}
                aria-label="Open menu"
                className="sm:hidden fixed top-2 left-2 z-50 bg-muted border border-border rounded-full p-2 cursor-pointer"
            >
                <Menu size={16} />
            </button>

            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 sm:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div 
                ref={drawerRef}
                {...(isOpen ? { role: "dialog", "aria-modal": true, "aria-label": "Navigation menu" } : {})}
                className={`fixed sm:sticky sm:top-0 h-screen inset-y-0 left-0 z-50 transition-transform duration-200 sm:translate-x-0 ${
                            isOpen ? "translate-x-0" : "-translate-x-full"
                        }`}>
                {isOpen && (
                    <button
                        ref={closeButtonRef}
                        onClick={() => setIsOpen(false)}
                        aria-label="Close menu"
                        className="sm:hidden absolute top-2 right-2 z-50 bg-muted border border-border rounded-full p-2 cursor-pointer">
                        <X size={16} />
                    </button>
                )}
                {children}
            </div>
        </>
    )
}