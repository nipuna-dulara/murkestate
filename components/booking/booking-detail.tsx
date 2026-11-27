"use client"

import { useState } from "react"
import Link from "next/link"
import { Building2, Check, Clock, Copy, Receipt, X } from "lucide-react"

import { ReceiptUpload } from "@/components/booking/receipt-upload"
import { useRates, useSettings } from "@/components/settings-provider"
import { CONTACT, HOLD_HOURS, formatMoney } from "@/lib/booking-config"
import {
  type Booking,
  STATUS_LABELS,
  TRANSPORT_LABELS,
  formatDate,
  plural,
  splitPayment,
} from "@/lib/bookings"

/**
 * The whole of a guest's booking page: status, stay summary, itemised bill,
 * bank details and the receipt uploader.
 */
export function BookingDetail({ booking }: { booking: Booking }) {
  const awaitingPayment = booking.status === "pending_payment"
  const underReview = booking.status === "under_review"
  const closed = booking.status === "rejected" || booking.status === "cancelled"
  const { advance, balance } = splitPayment(booking.quote.total, useRates())

  return (
    <div>
      <p className="text-sm tracking-[0.3em] uppercase text-muted-foreground mb-4">
        Booking {booking.reference}
      </p>
      <h1 className="font-serif text-3xl md:text-5xl mb-8">
        {formatDate(booking.checkIn)} — {formatDate(booking.checkOut)}
      </h1>

      <StatusBanner booking={booking} />

      {/* Stay summary */}
      <dl className="divide-y divide-border border-y border-border mt-12">
        <Row label="Reference" value={booking.reference} />
        <Row label="Name" value={booking.name} />
        <Row label="Nights" value={plural(booking.quote.nights, "night")} />
        <Row label="Guests" value={plural(booking.guests, "guest")} />
        <Row label="Getting here" value={TRANSPORT_LABELS[booking.transport]} />
      </dl>

      {/* The bill, and — while anything is owed — how to settle it. */}
      <div className="mt-16">
        <h2 className="font-serif text-2xl mb-6 flex items-center gap-3">
          <Receipt className="w-5 h-5" /> Your bill
        </h2>
        <Bill booking={booking} />
      </div>

      {(awaitingPayment || underReview) && (
        <>
          <div className="mt-12">
            <h2 className="font-serif text-2xl mb-2 flex items-center gap-3">
              <Building2 className="w-5 h-5" /> Pay by bank transfer
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Transfer the {formatMoney(advance)} advance to the account below, quoting{" "}
              <strong className="font-medium">{booking.reference}</strong> as the reference
              {balance > 0 && <>. The remaining {formatMoney(balance)} is paid when you arrive</>}.
              You can also send the slip on WhatsApp to{" "}
              <a href={`https://wa.me/${CONTACT.whatsapp}`} className="underline hover:text-foreground">
                {CONTACT.phone}
              </a>
              .
            </p>
            <BankDetails reference={booking.reference} amount={advance} />
          </div>

          <div className="mt-16 pt-12 border-t border-border">
            <ReceiptUpload bookingId={booking.id} hasExisting={Boolean(booking.receiptPath)} />
          </div>
        </>
      )}

      {closed && (
        <div className="mt-12">
          <p className="text-muted-foreground leading-relaxed">
            {booking.adminNote ||
              "These dates have been released. If you think this is a mistake, get in touch and we will sort it out."}
          </p>
          <div className="flex flex-wrap gap-4 mt-8">
            <Link
              href="/reserve"
              className="px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 transition-opacity"
            >
              Try other dates
            </Link>
            <a
              href={`https://wa.me/${CONTACT.whatsapp}`}
              className="px-8 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      )}

      {booking.status === "confirmed" && (
        <div className="mt-12 bg-secondary p-8">
          <h2 className="font-serif text-2xl mb-4">Getting to us</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            {booking.transport === "estate_transfer"
              ? "Your 4x4 transfer is booked. We will message you the meeting point on the main road and a pickup time a few days before you arrive."
              : booking.transport === "hike"
                ? "You are hiking up. Please start the climb in daylight, carry water, and message us when you set off so we know to expect you."
                : "You are driving your own 4x4. The last stretch is steep and rutted — come in daylight if you can, and message us when you turn off the main road."}
          </p>
          <p className="text-sm text-muted-foreground">
            Questions before you travel:{" "}
            <a href={`https://wa.me/${CONTACT.whatsapp}`} className="underline hover:text-foreground">
              {CONTACT.phone}
            </a>
          </p>
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-16">
        Keep this page bookmarked — it is your live booking status. Full{" "}
        <Link href="/terms" className="underline hover:text-foreground">
          terms and conditions
        </Link>
        .
      </p>
    </div>
  )
}

function StatusBanner({ booking }: { booking: Booking }) {
  const config = {
    pending_payment: {
      icon: Clock,
      tone: "border-amber-600/40 bg-amber-400/15 text-amber-950",
      title: "Your dates are held",
      body: `We are holding ${formatDate(booking.checkIn)}–${formatDate(
        booking.checkOut,
      )} for ${HOLD_HOURS} hours. Make the transfer and upload the slip below, and we will confirm from there.`,
    },
    under_review: {
      icon: Clock,
      tone: "border-amber-600/40 bg-amber-400/15 text-amber-950",
      title: "We have your receipt",
      body: "We are checking it against our account. Your dates stay held while we do — this page updates on its own once we confirm.",
    },
    confirmed: {
      icon: Check,
      tone: "border-emerald-600/40 bg-emerald-500/15 text-emerald-950",
      title: "Confirmed — we will see you on the mountain",
      body:
        booking.adminNote ||
        "Advance received and your nights are locked in. The balance is paid when you arrive.",
    },
    rejected: {
      icon: X,
      tone: "border-red-600/40 bg-red-500/15 text-red-950",
      title: "We could not verify this payment",
      body: "Your dates have been released. If you did send the transfer, message us with the slip and we will look again.",
    },
    cancelled: {
      icon: X,
      tone: "border-neutral-500/40 bg-neutral-400/20 text-neutral-900",
      title: "Cancelled",
      body: "This booking has been cancelled and the dates are back on the calendar.",
    },
  }[booking.status]

  const Icon = config.icon

  return (
    <div className={`border px-6 py-6 ${config.tone}`}>
      <div className="flex items-start gap-4">
        <Icon className="w-5 h-5 shrink-0 mt-1" />
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase opacity-70 mb-2">
            {STATUS_LABELS[booking.status]}
          </p>
          <h2 className="font-serif text-xl mb-2">{config.title}</h2>
          <p className="text-sm leading-relaxed opacity-90">{config.body}</p>
        </div>
      </div>
    </div>
  )
}

/** Itemised so the guest can see exactly what the transfer is meant to cover. */
function Bill({ booking }: { booking: Booking }) {
  const { quote } = booking
  const RATES = useSettings().settings.rates
  const extraGuests = Math.max(0, booking.guests - RATES.includedGuests)
  const { advance, balance } = splitPayment(quote.total, RATES)
  const confirmed = booking.status === "confirmed"

  return (
    <div className="border border-border">
      <dl className="divide-y divide-border">
        <BillLine
          label={`${formatMoney(RATES.perNight)} × ${plural(quote.nights, "night")}`}
          sub={`Package price, up to ${plural(RATES.includedGuests, "guest")}`}
          value={quote.accommodation}
        />
        {quote.extraGuests > 0 && (
          <BillLine
            label={`${plural(extraGuests, "extra guest")} × ${plural(quote.nights, "night")}`}
            sub={`${formatMoney(RATES.extraGuestPerNight)} per guest per night`}
            value={quote.extraGuests}
          />
        )}
        {quote.cleaning > 0 && <BillLine label="Cleaning" value={quote.cleaning} />}
        {quote.transfer > 0 && (
          <BillLine
            label={`4x4 transfer × ${plural(quote.vehicles, "vehicle")}`}
            sub={`${formatMoney(RATES.transferPerVehicle)} per vehicle, return`}
            value={quote.transfer}
          />
        )}
      </dl>

      <div className="flex items-baseline justify-between gap-4 px-6 py-5 bg-secondary border-t border-border">
        <span className="text-sm tracking-[0.2em] uppercase">Total</span>
        <span className="font-serif text-3xl">{formatMoney(quote.total)}</span>
      </div>
      <dl className="divide-y divide-border border-t border-border">
        <BillLine
          label={confirmed ? "Advance received" : "Advance to confirm"}
          sub="By bank transfer"
          value={advance}
        />
        {balance > 0 && <BillLine label="Balance" sub="Paid on arrival" value={balance} />}
      </dl>
    </div>
  )
}

function BillLine({ label, sub, value }: { label: string; sub?: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-6 px-6 py-4">
      <dt className="min-w-0">
        <span className="block text-sm">{label}</span>
        {sub && <span className="block text-xs text-muted-foreground mt-0.5">{sub}</span>}
      </dt>
      <dd className="text-sm shrink-0">{formatMoney(value)}</dd>
    </div>
  )
}

function BankDetails({ reference, amount }: { reference: string; amount: number }) {
  const BANK_DETAILS = useSettings().settings.bank
  const [copied, setCopied] = useState("")

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      setTimeout(() => setCopied(""), 2000)
    } catch {
      // Clipboard blocked — the value is on screen to type out anyway.
    }
  }

  const rows: { label: string; value: string; copyable?: boolean }[] = [
    { label: "Amount", value: formatMoney(amount), copyable: true },
    { label: "Payment reference", value: reference, copyable: true },
    { label: "Account name", value: BANK_DETAILS.accountName },
    { label: "Account number", value: BANK_DETAILS.accountNumber, copyable: true },
    { label: "Bank", value: `${BANK_DETAILS.bankName} — ${BANK_DETAILS.branch}` },
    { label: "SWIFT", value: BANK_DETAILS.swift, copyable: true },
  ]

  return (
    <div className="bg-secondary">
      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-4 px-6 py-4">
            <dt className="w-40 shrink-0 text-sm tracking-wider uppercase text-muted-foreground">
              {row.label}
            </dt>
            <dd className="flex-1 min-w-0 text-sm font-medium break-words">{row.value}</dd>
            {row.copyable && (
              <button
                type="button"
                onClick={() => copy(row.label, row.value)}
                aria-label={`Copy ${row.label}`}
                className="p-2 border border-border hover:bg-background transition-colors shrink-0"
              >
                {copied === row.label ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        ))}
      </dl>
      <p className="px-6 py-4 text-xs text-muted-foreground border-t border-border">
        {BANK_DETAILS.reference} Bank charges are payable by you — please send the full amount net of
        fees.
      </p>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-1 py-3">
      <dt className="w-40 shrink-0 text-sm tracking-wider uppercase text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm flex-1 min-w-0">{value}</dd>
    </div>
  )
}
