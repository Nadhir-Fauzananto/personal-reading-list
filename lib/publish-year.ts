export function getPublishYear(publishedDate: string | null): string | null {
    if (!publishedDate) {
        return null
    }
    const year = publishedDate.slice(0, 4)
    return (/^\d{4}$/.test(year) ? year : null)
}
