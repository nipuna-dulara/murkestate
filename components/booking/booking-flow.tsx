"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Loader2, Mail, MessageSquare, Phone, User } from "lucide-react"

import { AvailabilityCalendar, type DateRange } from "@/components/booking/availability-calendar"
import { TermsAcknowledgement, allAcknowledged } from "@/components/booking/terms-acknowledgement"
import { STAY, formatMoney } from "@/lib/booking-config"
import { useRates } from "@/components/settings-provider"
import type { Rates } from "@/lib/settings"
import {
  type AvailabilityMap,
  type TransportChoice,
  BookingConflictError,
  TRANSPORT_LABELS,
  createBooking,
  describeFirebaseError,
  formatDate,
  plural,
  quoteStay,
  splitPayment,
  subscribeToAvailability,
  validateStay,
} from "@/lib/bookings"
import { rememberBooking } from "@/lib/recent-bookings"

const STEPS = ["Dates", "Your details", "Review"] as const

function transportNotes(rates: Rates): Record<TransportChoice, string> {
  return {
    own_4x4: "Genuine high-clearance 4x4 only — crossovers and vans will not make the climb.",
    hike: "Park in our parking area about 1 km below and walk up. Pack light and arrive in daylight.",
    estate_transfer: `Not included in the package price: ${formatMoney(rates.transferPerVehicle)} per vehicle, up to ${rates.transferSeatsPerVehicle} guests.`,
  }
}

const inputClass =
  "w-full bg-input border border-border px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"

const labelClass =
  "flex items-center gap-2 text-sm tracking-wider uppercase text-muted-foreground mb-2"

export function BookingFlow() {
  const router = useRouter()
  const rates = useRates()
  const TRANSPORT_NOTES = transportNotes(rates)

  const [step, setStep] = useState(0)
  const [availability, setAvailability] = useState<AvailabilityMap>({})
  const [availabilityLoading, setAvailabilityLoading] = useState(true)
  const [availabilityError, setAvailabilityError] = useState("")

  const [range, setRange] = useState<DateRange>({ checkIn: "", checkOut: "" })
  const [guests, setGuests] = useState(2)
  const [transport, setTransport] = useState<TransportChoice>("own_4x4")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [message, setMessage] = useState("")
  const [accepted, setAccepted] = useState<Record<string, boolean>>({})

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const unsubscribe = subscribeToAvailability(
      (map) => {
        setAvailability(map)
        setAvailabilityLoading(false)
        setAvailabilityError("")
      },
      (err) => {
        setAvailabilityLoading(false)
        setAvailabilityError(
          describeFirebaseError(err, "We could not load the calendar. Reload, or write to us and we will check dates by hand."),
        )
      },
    )
    return unsubscribe
  }, [])

  const quote = useMemo(
    () => quoteStay({ ...range, guests, transport }, rates),
    [range, guests, transport, rates],
  )

  const stayProblem = range.checkOut ? validateStay({ ...range, guests }, availability) : null
  const datesReady = Boolean(range.checkIn && range.checkOut) && !stayProblem
  const detailsReady =
    name.trim().length > 1 &&
    /^\S+@\S+\.\S+$/.test(email.trim()) &&
    phone.trim().length > 5 &&
    allAcknowledged(accepted)

  async function handleSubmit() {
    setError("")

    const problem = validateStay({ ...range, guests }, availability)
    if (problem) {
      setError(problem)
      setStep(0)
      return
    }

    setSubmitting(true)
    try {
      const { id, reference } = await createBooking(
        {
          name,
          email,
          phone,
          guests,
          checkIn: range.checkIn,
          checkOut: range.checkOut,
          transport,
          message,
        },
        rates,
      )
      rememberBooking({ id, reference, checkIn: range.checkIn })
      router.push(`/booking?id=${id}`)
    } catch (err) {
      setSubmitting(false)
      if (err instanceof BookingConflictError) {
        setError(`${err.message} Pick another window — the calendar has just refreshed.`)
        setRange({ checkIn: "", checkOut: "" })
        setStep(0)
        return
      }
      setError(describeFirebaseError(err, "We could not save your booking. Please try again."))
    }
  }

  return (
    <div className="bg-card border border-border">
      <StepHeader step={step} />

      <div className="p-6 md:p-10">
        {step === 0 && (
          <Step>
            {availabilityError && <Notice tone="error">{availabilityError}</Notice>}

            <AvailabilityCalendar
              availability={availability}
              value={range}
              onChange={(next) => {
                setRange(next)
                setError("")
              }}
              loading={availabilityLoading}
            />

            {range.checkIn && (
              <div className="mt-8 pt-6 border-t border-border flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <p className="font-serif text-lg">
                  {formatDate(range.checkIn)}
                  {range.checkOut && ` — ${formatDate(range.checkOut)}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {range.checkOut ? plural(quote.nights, "night") : "Now choose your departure day"}
                </p>
              </div>
            )}

            {stayProblem && <Notice tone="error">{stayProblem}</Notice>}
          </Step>
        )}

        {step === 1 && (
          <Step>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="guests" className={labelClass}>
                  <User className="w-4 h-4" /> Guests
                </label>
                <select
                  id="guests"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className={inputClass}
                >
                  {Array.from({ length: STAY.maxGuests }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {plural(n, "guest")}
                    </option>
                  ))}
                </select>
                {guests > rates.includedGuests && rates.extraGuestPerNight > 0 && (
                  <p className="text-xs text-muted-foreground mt-2">
                    The {formatMoney(rates.perNight)} package covers {rates.includedGuests} guests;
                    each extra guest is {formatMoney(rates.extraGuestPerNight)} per night.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="name" className={labelClass}>
                  <User className="w-4 h-4" /> Full name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className={labelClass}>
                  <Mail className="w-4 h-4" /> Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="phone" className={labelClass}>
                  <Phone className="w-4 h-4" /> Phone / WhatsApp
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+94 77 123 4567"
                  className={inputClass}
                />
              </div>
            </div>

            <fieldset className="mt-8">
              <legend className={labelClass}>How will you get up the mountain?</legend>
              <div className="grid gap-3">
                {(Object.keys(TRANSPORT_LABELS) as TransportChoice[]).map((choice) => (
                  <label
                    key={choice}
                    className={`flex items-start gap-4 border px-5 py-4 cursor-pointer transition-colors ${
                      transport === choice
                        ? "border-navy bg-secondary"
                        : "border-border hover:bg-secondary/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="transport"
                      value={choice}
                      checked={transport === choice}
                      onChange={() => setTransport(choice)}
                      className="mt-1 accent-navy"
                    />
                    <span>
                      <span className="block text-sm font-medium">{TRANSPORT_LABELS[choice]}</span>
                      <span className="block text-sm text-muted-foreground mt-1">
                        {TRANSPORT_NOTES[choice]}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-8">
              <label htmlFor="message" className={labelClass}>
                <MessageSquare className="w-4 h-4" /> Anything we should know?
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                placeholder="Dietary needs, arrival time, celebrations, mobility considerations…"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="mt-10">
              <TermsAcknowledgement accepted={accepted} onChange={setAccepted} />
            </div>
          </Step>
        )}

        {step === 2 && (
          <Step>
            <h3 className="font-serif text-2xl mb-8">Check this over</h3>

            <dl className="divide-y divide-border border-y border-border">
              <Row label="Arrival" value={formatDate(range.checkIn)} />
              <Row label="Departure" value={formatDate(range.checkOut)} />
              <Row label="Nights" value={plural(quote.nights, "night")} />
              <Row label="Guests" value={plural(guests, "guest")} />
              <Row label="Getting here" value={TRANSPORT_LABELS[transport]} />
              <Row label="Name" value={name} />
              <Row label="Email" value={email} />
              <Row label="Phone" value={phone} />
              {message.trim() && <Row label="Notes" value={message.trim()} />}
            </dl>

            <div className="mt-10 bg-secondary p-6 md:p-8">
              <h4 className="text-sm tracking-[0.2em] uppercase text-muted-foreground mb-6">
                Your total
              </h4>
              <dl className="space-y-3 text-sm">
                <Line
                  label={`${formatMoney(rates.perNight)} × ${plural(quote.nights, "night")}`}
                  value={quote.accommodation}
                />
                {quote.extraGuests > 0 && (
                  <Line
                    label={`${plural(guests - rates.includedGuests, "extra guest")} × ${plural(
                      quote.nights,
                      "night",
                    )}`}
                    value={quote.extraGuests}
                  />
                )}
                {quote.cleaning > 0 && <Line label="Cleaning" value={quote.cleaning} />}
                {quote.transfer > 0 && (
                  <Line
                    label={`4x4 transfer × ${plural(quote.vehicles, "vehicle")}`}
                    value={quote.transfer}
                  />
                )}
              </dl>
              <div className="flex items-baseline justify-between mt-6 pt-6 border-t border-border">
                <span className="text-sm tracking-widest uppercase">Total</span>
                <span className="font-serif text-3xl">
                  {formatMoney(quote.total)}
                </span>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <Line label="Advance to confirm, by bank transfer" value={splitPayment(quote.total, rates).advance} />
                <Line label="Balance, paid on arrival" value={splitPayment(quote.total, rates).balance} />
              </dl>
              <p className="text-xs text-muted-foreground mt-4">
                We will show you the account details and your booking reference on the next screen —
                nothing is charged now, and your dates are held until we have checked your receipt.
                The advance is non-refundable if you cancel less than 7 days before arrival.
                Food is not included; you are welcome to bring your own and use our kitchen.
              </p>
            </div>
          </Step>
        )}

        {error && <Notice tone="error">{error}</Notice>}

        <div className="flex items-center justify-between gap-4 mt-10 pt-8 border-t border-border">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || submitting}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary disabled:opacity-0 disabled:pointer-events-none transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {step < 2 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 0 ? !datesReady : !detailsReady}
              className="inline-flex items-center gap-2 px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 disabled:opacity-30 transition-opacity"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 disabled:opacity-50 transition-opacity"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Holding your dates…
                </>
              ) : (
                <>
                  Request these dates <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */

function StepHeader({ step }: { step: number }) {
  return (
    <div className="grid grid-cols-3 border-b border-border">
      {STEPS.map((label, index) => (
        <div
          key={label}
          className={`px-4 py-4 text-center border-r border-border last:border-r-0 transition-colors ${
            index === step ? "bg-navy text-white" : index < step ? "bg-secondary" : ""
          }`}
        >
          <span className="text-[10px] md:text-xs tracking-[0.2em] uppercase">
            {index + 1}. {label}
          </span>
        </div>
      ))}
    </div>
  )
}

function Step({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      {children}
    </motion.div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-1 py-3">
      <dt className="w-40 shrink-0 text-sm tracking-wider uppercase text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm flex-1 min-w-0 whitespace-pre-wrap">{value}</dd>
    </div>
  )
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>
        {formatMoney(value)}
      </dd>
    </div>
  )
}

function Notice({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) {
  return (
    <p
      className={`mt-6 px-5 py-4 text-sm border ${
        tone === "error"
          ? "border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line"
          : "border-border bg-secondary text-muted-foreground"
      }`}
    >
      {children}
    </p>
  )
}
