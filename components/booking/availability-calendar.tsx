"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import {
  type AvailabilityMap,
  type DayStatus,
  addDays,
  dayStatus,
  fromDateKey,
  nightKeys,
  toDateKey,
  todayKey,
} from "@/lib/bookings"
import { STAY } from "@/lib/booking-config"

export interface DateRange {
  checkIn: string
  checkOut: string
}

interface Props {
  availability: AvailabilityMap
  value: DateRange
  onChange: (range: DateRange) => void
  /** Admin mode lets blocked days be clicked so they can be managed. */
  selectable?: (status: DayStatus) => boolean
  months?: number
  loading?: boolean
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

const SWATCH: Record<DayStatus, string> = {
  available: "bg-emerald-500/20 border-emerald-600/40 text-navy hover:bg-emerald-500/35",
  pending: "bg-amber-400/40 border-amber-600/50 text-navy",
  booked: "bg-red-500/25 border-red-600/50 text-navy",
  closed: "bg-neutral-400/30 border-neutral-500/40 text-navy/60 line-through",
  past: "bg-transparent border-transparent text-navy/25",
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 12)
}

/** Monday-first offset for the first cell of a month grid. */
function leadingBlanks(monthStart: Date) {
  return (monthStart.getDay() + 6) % 7
}

function daysInMonth(monthStart: Date) {
  return new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate()
}

export function AvailabilityCalendar({
  availability,
  value,
  onChange,
  selectable = (status) => status === "available",
  months = 2,
  loading = false,
}: Props) {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()))
  const [hovered, setHovered] = useState<string | null>(null)

  const firstMonth = startOfMonth(new Date())
  const lastMonth = startOfMonth(addDays(new Date(), STAY.bookingWindowDays))

  const canGoBack = cursor > firstMonth
  const canGoForward = new Date(cursor.getFullYear(), cursor.getMonth() + months, 1, 12) <= lastMonth

  // Nights the current selection covers — or, while picking, would cover.
  const highlighted = useMemo(() => {
    const end = value.checkOut || (value.checkIn && hovered && hovered > value.checkIn ? hovered : "")
    if (!value.checkIn || !end) return new Set(value.checkIn ? [value.checkIn] : [])
    return new Set(nightKeys(value.checkIn, end))
  }, [value.checkIn, value.checkOut, hovered])

  function handleClick(key: string, status: DayStatus) {
    if (!selectable(status)) return

    // Nothing picked yet, or a complete range: start over from this day.
    if (!value.checkIn || value.checkOut) {
      onChange({ checkIn: key, checkOut: "" })
      return
    }
    // Clicking on or before the arrival re-anchors the arrival.
    if (key <= value.checkIn) {
      onChange({ checkIn: key, checkOut: "" })
      return
    }
    // A departure is only valid if every night in between is free.
    const blocked = nightKeys(value.checkIn, key).some(
      (night) => !selectable(dayStatus(night, availability)),
    )
    onChange(blocked ? { checkIn: key, checkOut: "" } : { ...value, checkOut: key })
  }

  const monthStarts = Array.from({ length: months }, (_, i) =>
    new Date(cursor.getFullYear(), cursor.getMonth() + i, 1, 12),
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1, 12))}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="p-2 border border-border hover:bg-secondary disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <p className="text-sm tracking-[0.2em] uppercase text-muted-foreground">
          {loading ? "Loading availability…" : "Select your nights"}
        </p>

        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1, 12))}
          disabled={!canGoForward}
          aria-label="Next month"
          className="p-2 border border-border hover:bg-secondary disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className={months > 1 ? "grid md:grid-cols-2 gap-8" : ""}>
        {monthStarts.map((monthStart, index) => (
          <div key={monthStart.toISOString()} className={index > 0 ? "hidden md:block" : ""}>
            <p className="font-serif text-lg mb-4 text-center">
              {monthStart.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
            </p>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-[10px] tracking-widest uppercase text-muted-foreground py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1" onMouseLeave={() => setHovered(null)}>
              {Array.from({ length: leadingBlanks(monthStart) }, (_, i) => (
                <div key={`blank-${i}`} />
              ))}

              {Array.from({ length: daysInMonth(monthStart) }, (_, i) => {
                const date = new Date(monthStart.getFullYear(), monthStart.getMonth(), i + 1, 12)
                const key = toDateKey(date)
                const status = dayStatus(key, availability)
                const isSelectable = selectable(status)
                const isArrival = key === value.checkIn
                const isDeparture = key === value.checkOut
                const inRange = highlighted.has(key) || isDeparture

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!isSelectable}
                    onClick={() => handleClick(key, status)}
                    onMouseEnter={() => setHovered(key)}
                    aria-label={`${fromDateKey(key).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "long",
                    })} — ${STATUS_TEXT[status]}`}
                    aria-pressed={inRange}
                    className={[
                      "aspect-square flex items-center justify-center text-sm border transition-colors",
                      isSelectable ? "cursor-pointer" : "cursor-not-allowed",
                      inRange
                        ? "bg-navy border-navy text-white hover:bg-navy"
                        : SWATCH[status],
                      isArrival || isDeparture ? "font-semibold" : "",
                    ].join(" ")}
                  >
                    {i + 1}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <Legend />
    </div>
  )
}

const STATUS_TEXT: Record<DayStatus, string> = {
  available: "available",
  pending: "on hold, awaiting payment",
  booked: "booked",
  closed: "closed",
  past: "past",
}

function Legend() {
  const items: { status: DayStatus; label: string }[] = [
    { status: "available", label: "Available" },
    { status: "pending", label: "Being booked" },
    { status: "booked", label: "Booked" },
    { status: "closed", label: "Closed" },
  ]

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-8 pt-6 border-t border-border">
      {items.map((item) => (
        <div key={item.status} className="flex items-center gap-2">
          <span className={`w-3.5 h-3.5 border ${SWATCH[item.status]}`} />
          <span className="text-xs tracking-wider uppercase text-muted-foreground">{item.label}</span>
        </div>
      ))}
      <p className="text-xs text-muted-foreground w-full md:w-auto md:ml-auto">
        Departure day stays free for the next guest.
      </p>
    </div>
  )
}

export { todayKey }
