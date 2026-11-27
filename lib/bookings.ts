import {
  Timestamp,
  collection,
  deleteField,
  doc,
  documentId,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore"
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage"

import { db, storage } from "@/lib/firebase"
import { HOLD_HOURS, RECEIPT, STAY } from "@/lib/booking-config"
import type { Rates } from "@/lib/settings"

/* -------------------------------------------------------------------------- */
/*  Types                                                                      */
/* -------------------------------------------------------------------------- */

export type BookingStatus =
  /** Created; guest has not sent a transfer receipt yet. */
  | "pending_payment"
  /** Receipt uploaded, waiting for the estate to check it. */
  | "under_review"
  /** Estate verified the transfer. The nights are locked. */
  | "confirmed"
  /** Estate could not verify the transfer. Nights released. */
  | "rejected"
  /** Called off by either side. Nights released. */
  | "cancelled"

/** What a single square in the calendar is showing. */
export type DayStatus = "available" | "pending" | "booked" | "past" | "closed"

export type TransportChoice = "own_4x4" | "hike" | "estate_transfer"

export interface Booking {
  id: string
  reference: string
  name: string
  email: string
  phone: string
  guests: number
  checkIn: string // YYYY-MM-DD
  checkOut: string // YYYY-MM-DD
  /** Every night the stay occupies — check-out day excluded. */
  nights: string[]
  transport: TransportChoice
  message: string
  quote: Quote
  status: BookingStatus
  termsAcceptedAt: Timestamp | null
  holdExpiresAt: Timestamp | null
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
  receiptPath?: string
  receiptName?: string
  receiptUploadedAt?: Timestamp | null
  adminNote?: string
  reviewedAt?: Timestamp | null
  /** Set when an admin has typed a total by hand, overriding the rate card. */
  priceOverridden?: boolean
  editedAt?: Timestamp | null
  editedBy?: string
}

export type BookingInput = Pick<
  Booking,
  "name" | "email" | "phone" | "guests" | "checkIn" | "checkOut" | "transport" | "message"
>

export interface AvailabilityDay {
  date: string
  status: "pending" | "booked" | "closed"
  bookingId: string | null
  holdExpiresAt: Timestamp | null
}

/** date key -> day record, for every blocked day we know about. */
export type AvailabilityMap = Record<string, AvailabilityDay>

export class BookingConflictError extends Error {
  constructor(public readonly date: string) {
    super(`Those dates were taken while you were booking (${date}).`)
    this.name = "BookingConflictError"
  }
}

/* -------------------------------------------------------------------------- */
/*  Date helpers                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Dates are stored as plain `YYYY-MM-DD` keys rather than timestamps: a night
 * at the estate is a calendar day in Sri Lanka, not an instant, and keys keep
 * a guest booking from Sydney and an admin in Colombo looking at the same box.
 * Every Date we build sits at local noon so DST shifts can never roll it over.
 */

export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d, 12, 0, 0, 0)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function todayKey(): string {
  return toDateKey(new Date())
}

/* -------------------------------------------------------------------------- */
/*  Errors                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Firebase speaks in codes like `permission-denied`, which mean nothing to a
 * guest halfway through booking. Translate to something they can act on, and
 * put the fix for whoever runs the site in the console. In development the
 * original message is kept on the end, because there it is the point.
 */
export function describeFirebaseError(error: unknown, fallback: string): string {
  const code = (error as { code?: string })?.code ?? ""
  const raw = error instanceof Error ? error.message : String(error)

  let guestMessage = fallback
  let hint = ""

  if (code === "permission-denied" || /insufficient permissions/i.test(raw)) {
    hint =
      "Firestore rejected this write. Deploy the rules in firestore.rules:\n" +
      "  firebase deploy --only firestore:rules,storage:rules"
    guestMessage = "Our booking system turned that away. Please contact us and we will book you in by hand."
  } else if (/has not been used in project|SERVICE_DISABLED|is disabled/i.test(raw)) {
    hint =
      "The Cloud Firestore API is disabled for this project. Enable it at\n" +
      "  https://console.cloud.google.com/apis/library/firestore.googleapis.com?project=murkestate"
    guestMessage = "Our booking system is offline right now. Please contact us and we will book you in by hand."
  } else if (code === "unavailable" || /offline|network|Failed to get document/i.test(raw)) {
    guestMessage = "We could not reach our booking system. Check your connection and try again."
  } else if (code === "unauthenticated") {
    guestMessage = "Your session has expired. Sign in again and retry."
  }

  if (hint) console.error(`[murk] ${hint}\n`, error)

  // Developers need the real thing; guests never see this branch in production.
  return process.env.NODE_ENV === "production" ? guestMessage : `${guestMessage}\n\n[dev] ${raw}`
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = fromDateKey(checkOut).getTime() - fromDateKey(checkIn).getTime()
  return Math.round(ms / 86_400_000)
}

/** The nights a stay occupies. Check-out day is free for the next guest. */
export function nightKeys(checkIn: string, checkOut: string): string[] {
  const keys: string[] = []
  const total = nightsBetween(checkIn, checkOut)
  let cursor = fromDateKey(checkIn)
  for (let i = 0; i < total; i++) {
    keys.push(toDateKey(cursor))
    cursor = addDays(cursor, 1)
  }
  return keys
}

export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

export function formatDate(key: string): string {
  return fromDateKey(key).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

/* -------------------------------------------------------------------------- */
/*  Pricing                                                                    */
/* -------------------------------------------------------------------------- */

export interface Quote {
  nights: number
  vehicles: number
  accommodation: number
  extraGuests: number
  cleaning: number
  transfer: number
  total: number
}

/**
 * Rates are passed in rather than imported so the live Firestore settings win
 * over the build-time defaults. `firestore.rules` recomputes this same sum
 * server-side, so the two must stay in step — see expectedTotal() there.
 */
export function quoteStay(
  input: {
    checkIn: string
    checkOut: string
    guests: number
    transport: TransportChoice
  },
  rates: Rates,
): Quote {
  const nights = Math.max(0, nightsBetween(input.checkIn, input.checkOut))
  const extra = Math.max(0, input.guests - rates.includedGuests)

  const accommodation = nights * rates.perNight
  const extraGuests = nights * extra * rates.extraGuestPerNight
  const cleaning = nights > 0 ? rates.cleaningFee : 0

  const vehicles =
    input.transport === "estate_transfer"
      ? Math.ceil(input.guests / rates.transferSeatsPerVehicle)
      : 0
  const transfer = vehicles * rates.transferPerVehicle

  return {
    nights,
    vehicles,
    accommodation,
    extraGuests,
    cleaning,
    transfer,
    total: accommodation + extraGuests + cleaning + transfer,
  }
}

/** The advance a guest transfers to confirm, and the balance paid on arrival. */
export function splitPayment(total: number, rates: Rates): { advance: number; balance: number } {
  const advance = Math.min(rates.advance, total)
  return { advance, balance: total - advance }
}

/* -------------------------------------------------------------------------- */
/*  Availability                                                               */
/* -------------------------------------------------------------------------- */

/** A hold that has lapsed no longer blocks anything. */
export function isLapsed(day: AvailabilityDay | undefined, now = Date.now()): boolean {
  if (!day) return true
  if (day.status !== "pending") return false
  return !day.holdExpiresAt || day.holdExpiresAt.toMillis() <= now
}

export function dayStatus(
  key: string,
  availability: AvailabilityMap,
  now = Date.now(),
): DayStatus {
  if (key < todayKey()) return "past"
  const day = availability[key]
  if (!day) return "available"
  if (day.status === "closed") return "closed"
  if (day.status === "booked") return "booked"
  return isLapsed(day, now) ? "available" : "pending"
}

/**
 * Live view of every blocked night from today onwards. Doc IDs are date keys,
 * so a lexicographic range on `documentId()` is also a chronological one and
 * one listener covers the whole calendar however the guest pages through it.
 */
export function subscribeToAvailability(
  onChange: (map: AvailabilityMap) => void,
  onError?: (error: Error) => void,
) {
  const from = todayKey()
  const to = toDateKey(addDays(new Date(), STAY.bookingWindowDays + 31))

  return onSnapshot(
    query(
      collection(db, "availability"),
      where(documentId(), ">=", from),
      where(documentId(), "<=", to),
      orderBy(documentId()),
    ),
    (snap) => {
      const map: AvailabilityMap = {}
      snap.forEach((d) => {
        const data = d.data()
        map[d.id] = {
          date: d.id,
          status: data.status,
          bookingId: data.bookingId ?? null,
          holdExpiresAt: data.holdExpiresAt ?? null,
        }
      })
      onChange(map)
    },
    (error) => onError?.(error),
  )
}

/* -------------------------------------------------------------------------- */
/*  Validation                                                                 */
/* -------------------------------------------------------------------------- */

/** Returns a guest-facing message, or null when the stay is bookable. */
export function validateStay(
  input: { checkIn: string; checkOut: string; guests: number },
  availability: AvailabilityMap = {},
): string | null {
  const { checkIn, checkOut, guests } = input
  if (!checkIn || !checkOut) return "Choose your arrival and departure dates."

  const nights = nightsBetween(checkIn, checkOut)
  if (nights <= 0) return "Departure has to fall after arrival."
  if (nights < STAY.minNights) return `We host a minimum of ${plural(STAY.minNights, "night")}.`
  if (nights > STAY.maxNights) {
    return `Stays run up to ${plural(STAY.maxNights, "night")} — write to us for longer.`
  }

  const earliest = toDateKey(addDays(new Date(), STAY.leadTimeDays))
  if (checkIn < earliest) {
    return STAY.leadTimeDays === 1
      ? "Arrivals need at least a day's notice."
      : `Arrivals need ${STAY.leadTimeDays} days' notice.`
  }

  const latest = toDateKey(addDays(new Date(), STAY.bookingWindowDays))
  if (checkIn > latest) return "That is further ahead than we take bookings — please write to us."

  if (guests < 1) return "Tell us how many are coming."
  if (guests > STAY.maxGuests) return `The estate sleeps ${STAY.maxGuests}.`

  const clash = nightKeys(checkIn, checkOut).find(
    (key) => dayStatus(key, availability) !== "available",
  )
  if (clash) return `${formatDate(clash)} is no longer free. Try another window.`

  return null
}

/* -------------------------------------------------------------------------- */
/*  Creating a booking                                                         */
/* -------------------------------------------------------------------------- */

function makeReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789" // no I/O/0/1
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")
  return `MK-${code}`
}

/**
 * Writes the booking and claims each night in one transaction, so two guests
 * racing for the same weekend cannot both win: whoever commits second reads
 * the other's hold and gets a BookingConflictError.
 */
export async function createBooking(
  input: BookingInput,
  rates: Rates,
): Promise<{ id: string; reference: string }> {
  const nights = nightKeys(input.checkIn, input.checkOut)
  if (nights.length === 0) throw new Error("A stay needs at least one night.")

  const bookingRef = doc(collection(db, "bookings"))
  const reference = makeReference()
  const holdExpiresAt = Timestamp.fromMillis(Date.now() + HOLD_HOURS * 3_600_000)

  await runTransaction(db, async (tx) => {
    const dayRefs = nights.map((key) => doc(db, "availability", key))
    const snaps = await Promise.all(dayRefs.map((r) => tx.get(r)))

    const now = Date.now()
    for (const snap of snaps) {
      if (!snap.exists()) continue
      const data = snap.data()
      const held: AvailabilityDay = {
        date: snap.id,
        status: data.status,
        bookingId: data.bookingId ?? null,
        holdExpiresAt: data.holdExpiresAt ?? null,
      }
      // A lapsed hold is fair game; anything else belongs to someone.
      if (!isLapsed(held, now)) throw new BookingConflictError(snap.id)
    }

    tx.set(bookingRef, {
      reference,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      guests: input.guests,
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights,
      transport: input.transport,
      message: input.message.trim(),
      quote: quoteStay(input, rates),
      status: "pending_payment" satisfies BookingStatus,
      termsAcceptedAt: serverTimestamp(),
      holdExpiresAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    for (const dayRef of dayRefs) {
      tx.set(dayRef, {
        status: "pending",
        bookingId: bookingRef.id,
        holdExpiresAt,
        updatedAt: serverTimestamp(),
      })
    }
  })

  return { id: bookingRef.id, reference }
}

/* -------------------------------------------------------------------------- */
/*  Receipts                                                                   */
/* -------------------------------------------------------------------------- */

export function validateReceipt(file: File): string | null {
  if (file.size > RECEIPT.maxBytes) {
    return `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB — the limit is ${
      RECEIPT.maxBytes / 1024 / 1024
    } MB.`
  }
  const ok =
    RECEIPT.acceptedTypes.includes(file.type) ||
    (file.type === "" && /\.(jpe?g|png|heic|webp|pdf)$/i.test(file.name))
  if (!ok) return "Upload a photo or a PDF of the transfer slip."
  return null
}

/**
 * Uploads the slip and moves the booking into the admin's review queue.
 * The file lands under the booking id, which is what storage.rules keys on.
 */
export async function uploadReceipt(bookingId: string, file: File): Promise<string> {
  const problem = validateReceipt(file)
  if (problem) throw new Error(problem)

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80)
  const path = `receipts/${bookingId}/${Date.now()}-${safeName}`

  await uploadBytes(storageRef(storage, path), file, { contentType: file.type || undefined })

  await updateDoc(doc(db, "bookings", bookingId), {
    receiptPath: path,
    receiptName: file.name,
    receiptUploadedAt: serverTimestamp(),
    status: "under_review" satisfies BookingStatus,
    updatedAt: serverTimestamp(),
  })

  return path
}

/** Admin-only: storage reads are locked down, so this needs a signed-in admin. */
export function getReceiptUrl(path: string): Promise<string> {
  return getDownloadURL(storageRef(storage, path))
}

/* -------------------------------------------------------------------------- */
/*  Reading bookings                                                           */
/* -------------------------------------------------------------------------- */

function toBooking(id: string, data: Record<string, unknown>): Booking {
  return { id, ...(data as Omit<Booking, "id">) }
}

export async function getBooking(id: string): Promise<Booking | null> {
  const snap = await getDoc(doc(db, "bookings", id))
  return snap.exists() ? toBooking(snap.id, snap.data()) : null
}

export function subscribeToBooking(
  id: string,
  onChange: (booking: Booking | null) => void,
  onError?: (error: Error) => void,
) {
  return onSnapshot(
    doc(db, "bookings", id),
    (snap) => onChange(snap.exists() ? toBooking(snap.id, snap.data()) : null),
    (error) => onError?.(error),
  )
}

/** Admin-only: listing the collection is blocked for everyone else. */
export function subscribeToBookings(
  onChange: (bookings: Booking[]) => void,
  onError?: (error: Error) => void,
) {
  return onSnapshot(
    query(collection(db, "bookings"), orderBy("createdAt", "desc")),
    (snap) => onChange(snap.docs.map((d) => toBooking(d.id, d.data()))),
    (error) => onError?.(error),
  )
}

/* -------------------------------------------------------------------------- */
/*  Admin decisions                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Turns the hold into a firm booking. Re-checked in a transaction because a
 * hold can lapse — and be taken by someone else — between the guest booking
 * and the admin getting to the receipt.
 */
export async function confirmBooking(bookingId: string, note = ""): Promise<void> {
  await runTransaction(db, async (tx) => {
    const bookingRef = doc(db, "bookings", bookingId)
    const snap = await tx.get(bookingRef)
    if (!snap.exists()) throw new Error("That booking no longer exists.")

    const booking = toBooking(snap.id, snap.data())

    // Recompute the nights from the dates rather than trusting the stored
    // array: `nights` is written by the client, and a short array would lock
    // fewer nights than the stay actually covers, leaving the rest bookable.
    const nights = nightKeys(booking.checkIn, booking.checkOut)
    const dayRefs = nights.map((key) => doc(db, "availability", key))
    const daySnaps = await Promise.all(dayRefs.map((r) => tx.get(r)))

    for (const day of daySnaps) {
      const owner = day.exists() ? day.data().bookingId : null
      if (owner && owner !== bookingId) {
        throw new BookingConflictError(day.id)
      }
    }

    tx.update(bookingRef, {
      status: "confirmed" satisfies BookingStatus,
      nights,
      adminNote: note,
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      holdExpiresAt: deleteField(),
    })

    for (const dayRef of dayRefs) {
      tx.set(dayRef, {
        status: "booked",
        bookingId,
        holdExpiresAt: null,
        updatedAt: serverTimestamp(),
      })
    }
  })
}

/** Rejects or cancels, and hands the nights back to the calendar. */
export async function releaseBooking(
  bookingId: string,
  status: Extract<BookingStatus, "rejected" | "cancelled">,
  note = "",
): Promise<void> {
  const snap = await getDoc(doc(db, "bookings", bookingId))
  if (!snap.exists()) throw new Error("That booking no longer exists.")
  const booking = toBooking(snap.id, snap.data())

  const batch = writeBatch(db)
  batch.update(doc(db, "bookings", bookingId), {
    status,
    adminNote: note,
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  // Take the union of what was stored and what the dates imply, so a booking
  // with a tampered `nights` array still gives every night back.
  const nights = new Set([...booking.nights, ...nightKeys(booking.checkIn, booking.checkOut)])

  // Only clear days this booking still owns; a lapsed hold may have moved on.
  for (const key of nights) {
    const dayRef = doc(db, "availability", key)
    const day = await getDoc(dayRef)
    if (day.exists() && day.data().bookingId === bookingId) batch.delete(dayRef)
  }

  await batch.commit()
}

/* -------------------------------------------------------------------------- */
/*  Admin edits                                                                */
/* -------------------------------------------------------------------------- */

export interface BookingEdit {
  name: string
  email: string
  phone: string
  guests: number
  checkIn: string
  checkOut: string
  transport: TransportChoice
  message: string
  adminNote: string
  /** A hand-typed total. Null recomputes from the current rate card. */
  totalOverride: number | null
}

/**
 * Lets an admin change anything on a booking, including its dates. Moving the
 * dates means moving the nights it holds, so the whole edit runs in one
 * transaction: claim the new nights, verify nobody else owns them, release the
 * old ones, and write the booking — all or nothing.
 */
export async function updateBooking(
  bookingId: string,
  edit: BookingEdit,
  rates: Rates,
  editedBy: string,
): Promise<void> {
  const nights = nightKeys(edit.checkIn, edit.checkOut)
  if (nights.length === 0) throw new Error("Departure has to fall after arrival.")

  await runTransaction(db, async (tx) => {
    const bookingRef = doc(db, "bookings", bookingId)
    const snap = await tx.get(bookingRef)
    if (!snap.exists()) throw new Error("That booking no longer exists.")
    const booking = toBooking(snap.id, snap.data())

    const previous = new Set([...booking.nights, ...nightKeys(booking.checkIn, booking.checkOut)])
    const wanted = new Set(nights)

    // Firestore wants every read before the first write.
    const newRefs = nights.map((key) => doc(db, "availability", key))
    const staleKeys = [...previous].filter((key) => !wanted.has(key))
    const staleRefs = staleKeys.map((key) => doc(db, "availability", key))

    const [newSnaps, staleSnaps] = await Promise.all([
      Promise.all(newRefs.map((r) => tx.get(r))),
      Promise.all(staleRefs.map((r) => tx.get(r))),
    ])

    const now = Date.now()
    for (const day of newSnaps) {
      if (!day.exists()) continue
      const data = day.data()
      if (data.bookingId === bookingId) continue // already ours
      const held: AvailabilityDay = {
        date: day.id,
        status: data.status,
        bookingId: data.bookingId ?? null,
        holdExpiresAt: data.holdExpiresAt ?? null,
      }
      if (!isLapsed(held, now)) throw new BookingConflictError(day.id)
    }

    const quote = quoteStay(
      { checkIn: edit.checkIn, checkOut: edit.checkOut, guests: edit.guests, transport: edit.transport },
      rates,
    )
    const overridden = edit.totalOverride !== null && edit.totalOverride !== quote.total

    tx.update(bookingRef, {
      name: edit.name.trim(),
      email: edit.email.trim().toLowerCase(),
      phone: edit.phone.trim(),
      guests: edit.guests,
      checkIn: edit.checkIn,
      checkOut: edit.checkOut,
      nights,
      transport: edit.transport,
      message: edit.message.trim(),
      adminNote: edit.adminNote,
      quote: overridden ? { ...quote, total: edit.totalOverride as number } : quote,
      priceOverridden: overridden,
      editedAt: serverTimestamp(),
      editedBy,
      updatedAt: serverTimestamp(),
    })

    // Nights the booking no longer covers go back to the pool — but only the
    // ones it still owns, so we never delete another booking's hold.
    for (const day of staleSnaps) {
      if (day.exists() && day.data().bookingId === bookingId) tx.delete(day.ref)
    }

    // A confirmed booking keeps its nights locked; anything else re-holds them.
    const locked = booking.status === "confirmed"
    const holdExpiresAt = locked
      ? null
      : booking.holdExpiresAt ?? Timestamp.fromMillis(now + HOLD_HOURS * 3_600_000)

    for (const dayRef of newRefs) {
      tx.set(dayRef, {
        status: locked ? "booked" : "pending",
        bookingId,
        holdExpiresAt,
        updatedAt: serverTimestamp(),
      })
    }
  })
}

/** Admin-only: block nights with no booking behind them (maintenance, family). */
export async function setDatesClosed(dates: string[], closed: boolean): Promise<void> {
  const batch = writeBatch(db)
  for (const key of dates) {
    const dayRef = doc(db, "availability", key)
    if (closed) {
      batch.set(dayRef, {
        status: "closed",
        bookingId: null,
        holdExpiresAt: null,
        updatedAt: serverTimestamp(),
      })
    } else {
      batch.delete(dayRef)
    }
  }
  await batch.commit()
}

/* -------------------------------------------------------------------------- */
/*  Presentation                                                               */
/* -------------------------------------------------------------------------- */

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending_payment: "Awaiting receipt",
  under_review: "Receipt under review",
  confirmed: "Confirmed",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

export const STATUS_TONE: Record<BookingStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-900 border-amber-300",
  under_review: "bg-amber-100 text-amber-900 border-amber-300",
  confirmed: "bg-emerald-100 text-emerald-900 border-emerald-300",
  rejected: "bg-red-100 text-red-900 border-red-300",
  cancelled: "bg-neutral-200 text-neutral-700 border-neutral-300",
}

export const TRANSPORT_LABELS: Record<TransportChoice, string> = {
  own_4x4: "Driving our own 4x4",
  hike: "Walking up from the parking area",
  estate_transfer: "Resort 4x4 transfer (chargeable)",
}
