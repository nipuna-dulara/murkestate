"use client"

import { useState } from "react"
import { AlertTriangle, ChevronDown, ExternalLink, FileText, Loader2, Pencil } from "lucide-react"

import { AdminBookingEditor } from "@/components/admin/booking-editor"
import { useRates } from "@/components/settings-provider"
import { formatMoney } from "@/lib/booking-config"
import {
  type Booking,
  BookingConflictError,
  STATUS_LABELS,
  STATUS_TONE,
  TRANSPORT_LABELS,
  confirmBooking,
  describeFirebaseError,
  formatDate,
  nightKeys,
  quoteStay,
  splitPayment,
  getReceiptUrl,
  plural,
  releaseBooking,
} from "@/lib/bookings"

export function AdminBookingCard({ booking, editedBy }: { booking: Booking; editedBy: string }) {
  const rates = useRates()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(booking.adminNote ?? "")
  const [busy, setBusy] = useState<"confirm" | "reject" | "cancel" | null>(null)
  const [error, setError] = useState("")

  const [receiptUrl, setReceiptUrl] = useState("")
  const [receiptLoading, setReceiptLoading] = useState(false)

  async function loadReceipt() {
    if (!booking.receiptPath || receiptUrl) return
    setReceiptLoading(true)
    setError("")
    try {
      setReceiptUrl(await getReceiptUrl(booking.receiptPath))
    } catch (err) {
      setError(describeFirebaseError(err, "Could not open the receipt."))
    } finally {
      setReceiptLoading(false)
    }
  }

  async function run(action: "confirm" | "reject" | "cancel") {
    setBusy(action)
    setError("")
    try {
      if (action === "confirm") await confirmBooking(booking.id, note)
      else await releaseBooking(booking.id, action === "reject" ? "rejected" : "cancelled", note)
    } catch (err) {
      if (err instanceof BookingConflictError) {
        setError(
          `${formatDate(err.date)} was taken by another booking while this one sat unpaid. Release one of them first.`,
        )
      } else {
        setError(describeFirebaseError(err, "That didn't go through. Try again."))
      }
    } finally {
      setBusy(null)
    }
  }

  const decided = booking.status === "confirmed" || booking.status === "rejected" || booking.status === "cancelled"

  // `quote` and `nights` are written by the guest's browser, so re-derive both
  // from the dates and the live rate card before anyone approves a payment.
  const expected = quoteStay(booking, rates)
  const actualNights = nightKeys(booking.checkIn, booking.checkOut)
  const priceMismatch = !booking.priceOverridden && expected.total !== booking.quote.total
  const nightsMismatch = actualNights.length !== booking.nights.length

  return (
    <div className="border border-border bg-card">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          if (!open) void loadReceipt()
        }}
        aria-expanded={open}
        className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-secondary/60 transition-colors"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-lg">{booking.name}</span>
            <span className="text-xs tracking-widest uppercase text-muted-foreground">
              {booking.reference}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {formatDate(booking.checkIn)} — {formatDate(booking.checkOut)} ·{" "}
            {plural(booking.quote.nights, "night")} · {plural(booking.guests, "guest")} ·{" "}
            {formatMoney(booking.quote.total)}
          </p>
        </div>

        <span
          className={`shrink-0 px-3 py-1 text-[10px] tracking-[0.15em] uppercase border ${
            STATUS_TONE[booking.status]
          }`}
        >
          {STATUS_LABELS[booking.status]}
        </span>

        <ChevronDown
          className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="border-t border-border px-5 py-6 space-y-6">
          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <Field label="Email">
              <a href={`mailto:${booking.email}`} className="underline hover:text-foreground break-all">
                {booking.email}
              </a>
            </Field>
            <Field label="Phone">
              <a
                href={`https://wa.me/${booking.phone.replace(/\D/g, "")}`}
                className="underline hover:text-foreground"
              >
                {booking.phone}
              </a>
            </Field>
            <Field label="Getting here">{TRANSPORT_LABELS[booking.transport]}</Field>
            <Field label="Booked">
              {booking.createdAt ? booking.createdAt.toDate().toLocaleString("en-GB") : "—"}
            </Field>
            {booking.holdExpiresAt && !decided && (
              <Field label="Hold expires">
                {booking.holdExpiresAt.toDate().toLocaleString("en-GB")}
              </Field>
            )}
            {booking.receiptUploadedAt && (
              <Field label="Receipt sent">
                {booking.receiptUploadedAt.toDate().toLocaleString("en-GB")}
              </Field>
            )}
          </dl>

          {booking.message && (
            <div>
              <p className="text-xs tracking-widest uppercase text-muted-foreground mb-2">
                Guest notes
              </p>
              <p className="text-sm whitespace-pre-wrap bg-secondary px-4 py-3">{booking.message}</p>
            </div>
          )}

          {/* Price breakdown, so the receipt can be matched to an exact figure */}
          <div>
            <p className="text-xs tracking-widest uppercase text-muted-foreground mb-2">Charges</p>
            <dl className="text-sm space-y-1">
              <Line label="Accommodation" value={booking.quote.accommodation} />
              {booking.quote.extraGuests > 0 && (
                <Line label="Extra guests" value={booking.quote.extraGuests} />
              )}
              {booking.quote.cleaning > 0 && <Line label="Cleaning" value={booking.quote.cleaning} />}
              {booking.quote.transfer > 0 && (
                <Line
                  label={`4x4 transfer (${plural(booking.quote.vehicles, "vehicle")})`}
                  value={booking.quote.transfer}
                />
              )}
              <div className="flex justify-between pt-2 mt-2 border-t border-border font-medium">
                <dt>Total</dt>
                <dd>{formatMoney(booking.quote.total)}</dd>
              </div>
              <div className="flex justify-between font-medium">
                <dt>Advance to receive</dt>
                <dd>{formatMoney(splitPayment(booking.quote.total, rates).advance)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Balance, collected on arrival</dt>
                <dd>{formatMoney(splitPayment(booking.quote.total, rates).balance)}</dd>
              </div>
              {booking.priceOverridden && (
                <p className="text-xs text-muted-foreground pt-1">
                  Priced by hand — the rate card would give {formatMoney(expected.total)}.
                </p>
              )}
            </dl>
          </div>

          {/* Receipt */}
          <div>
            <p className="text-xs tracking-widest uppercase text-muted-foreground mb-2">
              Transfer receipt
            </p>
            {!booking.receiptPath ? (
              <p className="text-sm text-muted-foreground">Nothing uploaded yet.</p>
            ) : receiptLoading ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading receipt…
              </p>
            ) : receiptUrl ? (
              <div className="space-y-3">
                {booking.receiptPath.toLowerCase().endsWith(".pdf") ? (
                  <p className="flex items-center gap-2 text-sm">
                    <FileText className="w-4 h-4" /> {booking.receiptName}
                  </p>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={receiptUrl}
                    alt={`Transfer receipt for ${booking.reference}`}
                    className="max-h-96 border border-border object-contain bg-secondary"
                  />
                )}
                <a
                  href={receiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm underline hover:text-foreground"
                >
                  Open full size <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={loadReceipt}
                className="text-sm underline hover:text-foreground"
              >
                Load receipt
              </button>
            )}
          </div>

          {(priceMismatch || nightsMismatch) && (
            <div className="flex items-start gap-3 px-4 py-3 border border-amber-600/40 bg-amber-400/15 text-amber-950 text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">This booking does not match the rate card.</p>
                {priceMismatch && (
                  <p className="mt-1">
                    It stored {formatMoney(booking.quote.total)}; these dates and guests come to{" "}
                    {formatMoney(expected.total)}. Check the receipt against the higher figure, or
                    edit the booking to re-price it.
                  </p>
                )}
                {nightsMismatch && (
                  <p className="mt-1">
                    It claims {plural(booking.nights.length, "night")} on the calendar but the dates
                    span {plural(actualNights.length, "night")}. Confirming will correct this.
                  </p>
                )}
              </div>
            </div>
          )}

          {editing ? (
            <AdminBookingEditor
              booking={booking}
              editedBy={editedBy}
              onDone={() => setEditing(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit booking
            </button>
          )}

          {/* Decision */}
          <div className="pt-4 border-t border-border">
            <label
              htmlFor={`note-${booking.id}`}
              className="block text-xs tracking-widest uppercase text-muted-foreground mb-2"
            >
              Note to the guest (shown on their booking page)
            </label>
            <textarea
              id={`note-${booking.id}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Optional — e.g. 'Payment received in full, see you on the 14th.'"
              className="w-full bg-input border border-border px-4 py-3 text-sm resize-none focus:outline-none focus:border-primary transition-colors"
            />

            {error && (
              <p className="mt-4 px-4 py-3 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3 mt-4">
              {booking.status !== "confirmed" && (
                <Action
                  onClick={() => run("confirm")}
                  busy={busy === "confirm"}
                  disabled={busy !== null}
                  className="bg-emerald-700 text-white hover:opacity-85"
                >
                  Confirm booking
                </Action>
              )}
              {booking.status !== "rejected" && booking.status !== "cancelled" && (
                <>
                  <Action
                    onClick={() => run("reject")}
                    busy={busy === "reject"}
                    disabled={busy !== null}
                    className="bg-red-700 text-white hover:opacity-85"
                  >
                    Reject payment
                  </Action>
                  <Action
                    onClick={() => run("cancel")}
                    busy={busy === "cancel"}
                    disabled={busy !== null}
                    className="border border-border hover:bg-secondary"
                  >
                    Cancel booking
                  </Action>
                </>
              )}
            </div>

            <p className="text-xs text-muted-foreground mt-3">
              Confirming locks these nights red on the calendar. Rejecting or cancelling releases
              them.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs tracking-widest uppercase text-muted-foreground">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  )
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <dt>{label}</dt>
      <dd>
        {formatMoney(value)}
      </dd>
    </div>
  )
}

function Action({
  onClick,
  busy,
  disabled,
  className,
  children,
}: {
  onClick: () => void
  busy: boolean
  disabled: boolean
  className: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 px-6 py-3 text-sm tracking-widest uppercase disabled:opacity-40 transition-opacity ${className}`}
    >
      {busy && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  )
}
