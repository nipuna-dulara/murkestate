"use client"

import { useEffect, useMemo, useState } from "react"
import { signOut } from "firebase/auth"
import { CalendarOff, Loader2, LogOut, SlidersHorizontal } from "lucide-react"

import { AdminBookingCard } from "@/components/admin/booking-card"
import { AdminLogin } from "@/components/admin/admin-login"
import { AdminSettingsForm } from "@/components/admin/settings-form"
import { AvailabilityCalendar, type DateRange } from "@/components/booking/availability-calendar"
import { useAdmin } from "@/hooks/use-admin"
import { auth } from "@/lib/firebase"
import { formatMoney } from "@/lib/booking-config"
import {
  type AvailabilityMap,
  type Booking,
  describeFirebaseError,
  formatDate,
  nightKeys,
  plural,
  setDatesClosed,
  subscribeToAvailability,
  subscribeToBookings,
  todayKey,
} from "@/lib/bookings"

const TABS = [
  { id: "review", label: "Needs review" },
  { id: "upcoming", label: "Upcoming" },
  { id: "all", label: "All bookings" },
] as const

type TabId = (typeof TABS)[number]["id"]

export default function AdminPage() {
  const { user, isAdmin, loading: authLoading } = useAdmin()

  if (authLoading) {
    return (
      <Shell>
        <p className="flex items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Checking your access…
        </p>
      </Shell>
    )
  }

  if (!user) {
    return (
      <Shell>
        <AdminLogin />
      </Shell>
    )
  }

  if (!isAdmin) {
    return (
      <Shell>
        <AdminLogin notAdminEmail={user.email ?? "This account"} />
      </Shell>
    )
  }

  return <Dashboard email={user.email ?? ""} />
}

/* -------------------------------------------------------------------------- */

function Dashboard({ email }: { email: string }) {
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  const [availability, setAvailability] = useState<AvailabilityMap>({})
  const [error, setError] = useState("")
  const [tab, setTab] = useState<TabId>("review")

  useEffect(() => {
    const stopBookings = subscribeToBookings(setBookings, (err) =>
      setError(describeFirebaseError(err, "Could not load bookings.")),
    )
    const stopAvailability = subscribeToAvailability(setAvailability, (err) =>
      setError(describeFirebaseError(err, "Could not load the calendar.")),
    )
    return () => {
      stopBookings()
      stopAvailability()
    }
  }, [])

  const today = todayKey()

  const groups = useMemo(() => {
    const all = bookings ?? []
    return {
      review: all.filter((b) => b.status === "under_review" || b.status === "pending_payment"),
      upcoming: all
        .filter((b) => b.status === "confirmed" && b.checkOut >= today)
        .sort((a, b) => a.checkIn.localeCompare(b.checkIn)),
      all,
    }
  }, [bookings, today])

  const awaitingReceipt = groups.review.filter((b) => b.status === "under_review").length
  const upcomingValue = groups.upcoming.reduce((sum, b) => sum + b.quote.total, 0)

  const visible = groups[tab]

  return (
    <main className="bg-cream text-navy min-h-screen">
      <header className="bg-navy text-white">
        <div className="max-w-5xl mx-auto px-6 md:px-10 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-serif text-xl">Murk Nature Resort</p>
            <p className="text-xs tracking-[0.2em] uppercase text-white/60 mt-1">Bookings</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-white/70 hidden sm:inline">{email}</span>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-white/40 hover:bg-white hover:text-navy transition-colors text-xs tracking-widest uppercase"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 md:px-10 py-10">
        {error && (
          <p className="mb-8 px-5 py-4 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
            {error}
          </p>
        )}

        {/* Snapshot */}
        <div className="grid sm:grid-cols-3 gap-4 mb-12">
          <Stat
            label="Receipts to check"
            value={String(awaitingReceipt)}
            hint={awaitingReceipt ? "Waiting on you" : "All clear"}
          />
          <Stat
            label="Upcoming stays"
            value={String(groups.upcoming.length)}
            hint={groups.upcoming[0] ? `Next: ${formatDate(groups.upcoming[0].checkIn)}` : "None booked"}
          />
          <Stat
            label="Confirmed value"
            value={formatMoney(upcomingValue)}
            hint="Upcoming stays"
          />
        </div>

        {/* Bookings */}
        <div className="flex flex-wrap gap-2 mb-6">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-5 py-2.5 text-xs tracking-widest uppercase border transition-colors ${
                tab === item.id
                  ? "bg-navy text-white border-navy"
                  : "border-border hover:bg-secondary"
              }`}
            >
              {item.label}
              <span className="ml-2 opacity-60">{groups[item.id].length}</span>
            </button>
          ))}
        </div>

        {bookings === null ? (
          <p className="flex items-center gap-3 text-muted-foreground py-8">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading bookings…
          </p>
        ) : visible.length === 0 ? (
          <p className="text-muted-foreground py-8 border border-dashed border-border px-6 text-center">
            {tab === "review"
              ? "Nothing waiting. Every receipt has been dealt with."
              : tab === "upcoming"
                ? "No confirmed stays coming up."
                : "No bookings yet."}
          </p>
        ) : (
          <div className="space-y-3">
            {visible.map((booking) => (
              <AdminBookingCard key={booking.id} booking={booking} editedBy={email} />
            ))}
          </div>
        )}

        {/* Rates and bank details */}
        <section className="mt-20 pt-12 border-t border-border">
          <h2 className="font-serif text-2xl mb-2 flex items-center gap-3">
            <SlidersHorizontal className="w-5 h-5" /> Rates &amp; bank details
          </h2>
          <p className="text-muted-foreground text-sm mb-8 max-w-2xl">
            These are live: saving here changes what every guest sees on the site straight away, no
            redeploy needed.
          </p>
          <AdminSettingsForm email={email} />
        </section>

        {/* Calendar management */}
        <section className="mt-20 pt-12 border-t border-border">
          <h2 className="font-serif text-2xl mb-2 flex items-center gap-3">
            <CalendarOff className="w-5 h-5" /> Block out dates
          </h2>
          <p className="text-muted-foreground text-sm mb-8 max-w-2xl">
            Close nights the estate isn&apos;t taking guests — maintenance, family, bad road. Closed
            nights disappear from the guest calendar. Nights held or booked by a guest can only be
            freed from the booking itself.
          </p>
          <CalendarManager availability={availability} />
        </section>
      </div>
    </main>
  )
}

/* -------------------------------------------------------------------------- */

function CalendarManager({ availability }: { availability: AvailabilityMap }) {
  const [range, setRange] = useState<DateRange>({ checkIn: "", checkOut: "" })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  // A single click selects one night; a range selects every night in between.
  const selected = range.checkOut
    ? nightKeys(range.checkIn, range.checkOut)
    : range.checkIn
      ? [range.checkIn]
      : []

  const anyClosed = selected.some((key) => availability[key]?.status === "closed")

  async function apply(closed: boolean) {
    if (selected.length === 0) return
    setBusy(true)
    setError("")
    try {
      await setDatesClosed(selected, closed)
      setRange({ checkIn: "", checkOut: "" })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update those dates.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-card border border-border p-6 md:p-8">
      <AvailabilityCalendar
        availability={availability}
        value={range}
        onChange={setRange}
        selectable={(status) => status === "available" || status === "closed"}
      />

      {error && (
        <p className="mt-6 px-5 py-4 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 mt-8 pt-6 border-t border-border">
        <p className="text-sm text-muted-foreground flex-1 min-w-[12rem]">
          {selected.length === 0
            ? "Pick a night, or a range, to close or reopen."
            : `${plural(selected.length, "night")} selected — ${formatDate(selected[0])}${
                selected.length > 1 ? ` to ${formatDate(selected[selected.length - 1])}` : ""
              }`}
        </p>
        <button
          type="button"
          onClick={() => apply(true)}
          disabled={busy || selected.length === 0}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 disabled:opacity-30 transition-opacity"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />} Close nights
        </button>
        <button
          type="button"
          onClick={() => apply(false)}
          disabled={busy || !anyClosed}
          className="px-6 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary disabled:opacity-30 transition-colors"
        >
          Reopen
        </button>
      </div>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="bg-card border border-border px-6 py-5">
      <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground">{label}</p>
      <p className="font-serif text-3xl mt-2">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{hint}</p>
    </div>
  )
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-cream text-navy min-h-screen flex items-center justify-center px-6 py-20">
      <div className="w-full">{children}</div>
    </main>
  )
}
