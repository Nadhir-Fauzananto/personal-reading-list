import { describe, it, expect } from "vitest"
import { computeProgressPercent } from "@/lib/reading-progress"

describe("computeProgressPercent", () => {
    it("returns null when currentPage is null", () => {
        expect(computeProgressPercent(null, 300)).toBeNull()
    })

    it("computes a percentage when pageCount is a positive number", () => {
        expect(computeProgressPercent(150, 300)).toBe(50)
    })

    it("rounds to the nearest whole percent", () => {
        expect(computeProgressPercent(100, 300)).toBe(33)
    })

    it("clamps to 100 when currentPage exceeds pageCount", () => {
        expect(computeProgressPercent(400, 300)).toBe(100)
    })

    it("clamps to 0 when currentPage is negative", () => {
        expect(computeProgressPercent(-10, 300)).toBe(0)
    })

    it("falls back to treating currentPage as a raw percentage when pageCount is 0 (the Dune edge case)", () => {
        // Google Books' own catalog can report pageCount: 0 for sparse editions
        // (confirmed via direct DB query during the mobile-styling pass for
        // "Dune" - not a parsing bug). computeProgressPercent falls back to
        // clamping currentPage itself as a 0-100 percentage in that case.
        expect(computeProgressPercent(45, 0)).toBe(45)
    })

    it("falls back the same way when pageCount is null", () => {
        expect(computeProgressPercent(45, null)).toBe(45)
    })
})
