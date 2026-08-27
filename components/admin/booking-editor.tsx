"use client"

import { useMemo, useState } from "react"
import { Loader2 } from "lucide-react"

import { useRates } from "@/components/settings-provider"
import { CURRENCY, STAY, formatMoney } from "@/lib/booking-config"
import {
  type Booking,
  type BookingEdit,
  type TransportChoice,
  BookingConflictError,
  TRANSPORT_LABELS,
  describeFirebaseError,
  formatDate,
  nightsBetween,
  plural,
  quoteStay,
  updateBooking,
} from "@/lib/bookings"

const inputClass =
  "w-full bg-input border border-border px-3 py-2.5 text-sm focus:outline-none focus:border-primary transition-colors"

const labelClass = "block text-xs tracking-widest uppercase text-muted-foreground mb-1.5"

interface Props {
  booking: Booking
  editedBy: string
  onDone: () => void
}

export function AdminBookingEditor({ booking, editedBy, onDone }: Props) {
  const rates = useRates()

  const [form, setForm] = useState({
    name: booking.name,
    email: booking.email,
    phone: booking.phone,
    guests: booking.guests,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    transport: booking.transport,
    message: booking.message,
    adminNote: booking.adminNote ?? "",
  })

  // Blank means "use the rate card"; typing a number pins the total.
  const [totalOverride, setTotalOverride] = useState(
    booking.priceOverridden ? String(booking.quote.total) : "",
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const recomputed = useMemo(
    () =>
      quoteStay(
        {
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: form.guests,
          transport: form.transport,
        },
        rates,
      ),
    [form.checkIn, form.checkOut, form.guests, form.transport, rates],
  )

  const nights = nightsBetween(form.checkIn, form.checkOut)
  const overrideValue = totalOverride.trim() === "" ? null : Number(totalOverride)
  const overrideInvalid =
    overrideValue !== null && (!Number.isFinite(overrideValue) || overrideValue < 0)
  const effectiveTotal = overrideValue !== null && !overrideInvalid ? overrideValue : recomputed.total

  const problem =
    nights <= 0
      ? "Departure has to fall after arrival."
      : nights > STAY.maxNights
        ? `That is ${plural(nights, "night")}; the cap is ${STAY.maxNights}. Raise maxNights in booking-config.ts and firestore.rules first.`
        : form.guests < 1 || form.guests > STAY.maxGuests
          ? `Guests must be between 1 and ${STAY.maxGuests}.`
          : overrideInvalid
            ? "The override has to be a number, or blank to use the rate card."
            : ""

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
    setError("")
  }

  async function handleSave() {
    if (problem) return
    setSaving(true)
    setError("")
    try {
      const edit: BookingEdit = { ...form, totalOverride: overrideValue }
      await updateBooking(booking.id, edit, rates, editedBy)
      onDone()
    } catch (err) {
      setError(
        err instanceof BookingConflictError
          ? `${formatDate(err.date)} is held or booked by someone else. Free it first, or pick other dates.`
          : describeFirebaseError(err, "Could not save those changes."),
      )
      setSaving(false)
    }
  }

  return (
    <div className="border border-navy/30 bg-secondary/50 p-5 space-y-5">
      <div>
        <h4 className="font-serif text-lg">Edit booking</h4>
        <p className="text-sm text-muted-foreground mt-1">
          Moving the dates moves the nights this booking holds on the calendar.
          {booking.status === "confirmed"
            ? " It stays confirmed, so the new nights lock red immediately."
            : " The new nights are held, not booked, until you confirm."}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`e-name-${booking.id}`} className={labelClass}>
            Name
          </label>
          <input
            id={`e-name-${booking.id}`}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`e-email-${booking.id}`} className={labelClass}>
            Email
          </label>
          <input
            id={`e-email-${booking.id}`}
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`e-phone-${booking.id}`} className={labelClass}>
            Phone
          </label>
          <input
            id={`e-phone-${booking.id}`}
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`e-guests-${booking.id}`} className={labelClass}>
            Guests
          </label>
          <select
            id={`e-guests-${booking.id}`}
            value={form.guests}
            onChange={(e) => set("guests", Number(e.target.value))}
            className={inputClass}
          >
            {Array.from({ length: STAY.maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {plural(n, "guest")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`e-in-${booking.id}`} className={labelClass}>
            Arrival
          </label>
          <input
            id={`e-in-${booking.id}`}
            type="date"
            value={form.checkIn}
            onChange={(e) => set("checkIn", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`e-out-${booking.id}`} className={labelClass}>
            Departure
          </label>
          <input
            id={`e-out-${booking.id}`}
            type="date"
            value={form.checkOut}
            onChange={(e) => set("checkOut", e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`e-transport-${booking.id}`} className={labelClass}>
            Getting here
          </label>
          <select
            id={`e-transport-${booking.id}`}
            value={form.transport}
            onChange={(e) => set("transport", e.target.value as TransportChoice)}
            className={inputClass}
          >
            {(Object.keys(TRANSPORT_LABELS) as TransportChoice[]).map((choice) => (
              <option key={choice} value={choice}>
                {TRANSPORT_LABELS[choice]}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`e-message-${booking.id}`} className={labelClass}>
            Guest notes
          </label>
          <textarea
            id={`e-message-${booking.id}`}
            rows={2}
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      {/* Price */}
      <div className="border border-border bg-background p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs tracking-widest uppercase text-muted-foreground">
              From the rate card
            </p>
            <p className="text-sm mt-1">
              {plural(Math.max(0, nights), "night")} · {plural(form.guests, "guest")} ={" "}
              {formatMoney(recomputed.total)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs tracking-widest uppercase text-muted-foreground">Charging</p>
            <p className="font-serif text-2xl">{formatMoney(effectiveTotal)}</p>
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor={`e-total-${booking.id}`} className={labelClass}>
            Override the total ({CURRENCY}) — leave blank to use the rate card
          </label>
          <input
            id={`e-total-${booking.id}`}
            type="number"
            min={0}
            value={totalOverride}
            onChange={(e) => {
              setTotalOverride(e.target.value)
              setError("")
            }}
            placeholder={String(recomputed.total)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`e-note-${booking.id}`} className={labelClass}>
          Note to the guest
        </label>
        <textarea
          id={`e-note-${booking.id}`}
          rows={2}
          value={form.adminNote}
          onChange={(e) => set("adminNote", e.target.value)}
          className={`${inputClass} resize-none`}
        />
      </div>

      {(problem || error) && (
        <p className="px-4 py-3 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
          {problem || error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || Boolean(problem)}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 disabled:opacity-30 transition-opacity"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save changes
        </button>
        <button
          type="button"
          onClick={onDone}
          disabled={saving}
          className="px-6 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
