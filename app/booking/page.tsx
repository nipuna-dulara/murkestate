"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Loader2 } from "lucide-react"

import { BookingDetail } from "@/components/booking/booking-detail"
import { Footer } from "@/components/footer"
import { Navigation } from "@/components/navigation"
import { CONTACT } from "@/lib/booking-config"
import { type Booking, describeFirebaseError, formatDate, subscribeToBooking } from "@/lib/bookings"
import { type RememberedBooking, listRememberedBookings } from "@/lib/recent-bookings"

/**
 * One page, two jobs. `/booking?id=<id>` is a guest's own booking; `/booking`
 * with nothing on it lists the bookings made from this device.
 *
 * The id rides in the query string rather than the path because the site is a
 * static export — a `/booking/[id]` route would need every booking id known at
 * build time, and they are created by guests long afterwards.
 */
export default function BookingPage() {
  return (
    <main className="bg-cream text-navy min-h-screen">
      <Navigation />
      <section className="pt-32 pb-24 md:pt-40 md:pb-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-3xl mx-auto">
          {/* useSearchParams needs a boundary to prerender against. */}
          <Suspense fallback={<Waiting>Loading…</Waiting>}>
            <BookingPageBody />
          </Suspense>
        </div>
      </section>
      <Footer />
    </main>
  )
}

function BookingPageBody() {
  const id = useSearchParams().get("id")
  return id ? <SingleBooking id={id} /> : <BookingFinder />
}

/* -------------------------------------------------------------------------- */

function SingleBooking({ id }: { id: string }) {
  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    // Live, so the guest sees the confirmation the moment an admin approves.
    const unsubscribe = subscribeToBooking(
      id,
      (next) => {
        setBooking(next)
        setLoading(false)
      },
      (err) => {
        setLoading(false)
        setError(describeFirebaseError(err, "We could not load this booking."))
      },
    )
    return unsubscribe
  }, [id])

  if (loading) return <Waiting>Finding your booking…</Waiting>

  if (error || !booking) {
    return (
      <div>
        <h1 className="font-serif text-3xl md:text-4xl mb-4">We can&apos;t find that booking</h1>
        <p className="text-muted-foreground mb-8 whitespace-pre-line">
          {error ||
            "The link may be incomplete, or the booking may have been removed. Check the link we sent you, or get in touch and we will look it up."}
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/reserve"
            className="px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 transition-opacity"
          >
            Start a new booking
          </Link>
          <a
            href={`mailto:${CONTACT.email}`}
            className="px-8 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
          >
            Email us
          </a>
        </div>
      </div>
    )
  }

  return <BookingDetail booking={booking} />
}

/* -------------------------------------------------------------------------- */

function BookingFinder() {
  const [bookings, setBookings] = useState<RememberedBooking[] | null>(null)

  // localStorage is client-only, so read it after mount to keep hydration clean.
  useEffect(() => setBookings(listRememberedBookings()), [])

  return (
    <div>
      <p className="text-sm tracking-[0.3em] uppercase text-muted-foreground mb-4">Your bookings</p>
      <h1 className="font-serif text-3xl md:text-5xl mb-8">Find your booking</h1>

      {bookings === null && <Waiting>Checking this device…</Waiting>}

      {bookings !== null && bookings.length > 0 && (
        <>
          <p className="text-muted-foreground mb-8">
            Bookings made from this device. Open one to pay, send a receipt or check its status.
          </p>
          <ul className="divide-y divide-border border-y border-border">
            {bookings.map((booking) => (
              <li key={booking.id}>
                <Link
                  href={`/booking?id=${booking.id}`}
                  className="flex items-center justify-between gap-6 py-5 group"
                >
                  <span>
                    <span className="block font-serif text-lg">{booking.reference}</span>
                    <span className="block text-sm text-muted-foreground">
                      Arriving {formatDate(booking.checkIn)}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {bookings !== null && bookings.length === 0 && (
        <p className="text-muted-foreground leading-relaxed">
          We keep a shortcut to your booking on the device you booked from, and this device
          doesn&apos;t have one. Use the link from your confirmation, or send us your booking
          reference and we will pull it up.
        </p>
      )}

      <div className="flex flex-wrap gap-4 mt-12">
        <Link
          href="/reserve"
          className="px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 transition-opacity"
        >
          Make a booking
        </Link>
        <a
          href={`mailto:${CONTACT.email}`}
          className="px-8 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
        >
          Email us
        </a>
      </div>
    </div>
  )
}

function Waiting({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-muted-foreground">
      <Loader2 className="w-4 h-4 animate-spin" /> {children}
    </p>
  )
}
