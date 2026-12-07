export function computeProgressPercent(currentPage: number | null, pageCount: number | null): number | null {
    if (currentPage === null) {return null}
    if (pageCount && pageCount > 0) {
        return Math.min(100, Math.max(0, Math.round((currentPage / pageCount) * 100)))
    }
    return Math.min(100, Math.max(0, currentPage))
}
