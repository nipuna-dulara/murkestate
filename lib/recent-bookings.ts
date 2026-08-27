/**
 * A guest's booking page is reachable by its id, so we keep a local breadcrumb
 * on the device that made the booking. Purely a convenience — the id in the
 * URL is what actually grants access.
 */

const KEY = "murk.bookings"

export interface RememberedBooking {
  id: string
  reference: string
  checkIn: string
  savedAt: number
}

export function rememberBooking(entry: Omit<RememberedBooking, "savedAt">): void {
  if (typeof window === "undefined") return
  try {
    const existing = listRememberedBookings().filter((b) => b.id !== entry.id)
    const next = [{ ...entry, savedAt: Date.now() }, ...existing].slice(0, 10)
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Private browsing or blocked storage — the URL still works.
  }
}

export function listRememberedBookings(): RememberedBooking[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as RememberedBooking[]) : []
  } catch {
    return []
  }
}
