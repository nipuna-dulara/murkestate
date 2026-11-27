/**
 * Booking logic checks. Run with:  npm run test:logic
 *
 * Covers the parts that are easy to get quietly wrong — night ranges across
 * month, leap and DST boundaries, pricing, and which days the calendar paints.
 * Run under a DST timezone too:  TZ=America/New_York npm run test:logic
 */
import { createJiti } from "jiti"
import { existsSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")

// Nothing here talks to Firebase, but importing lib/bookings.ts pulls in
// lib/firebase.ts, which refuses to initialise without a config. Next loads
// .env.local on its own; plain node does not, so do it here — and fall back to
// throwaway values so the checks run on a machine with no .env.local at all.
const envFile = resolve(root, ".env.local")
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim()
  }
}
process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||= "test-api-key"
process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||= "test-project"
const jiti = createJiti(import.meta.url, { alias: { "@": root } })

const b = await jiti.import(`${root}/lib/bookings.ts`)
const cfg = await jiti.import(`${root}/lib/booking-config.ts`)

let failures = 0
const check = (label, actual, expected) => {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  const ok = a === e
  if (!ok) failures++
  console.log(`${ok ? "ok  " : "FAIL"}  ${label}${ok ? "" : `\n        got ${a}\n        want ${e}`}`)
}

console.log("— date keys —")
check("nightsBetween 2 nights", b.nightsBetween("2026-09-10", "2026-09-12"), 2)
check("nightKeys excludes checkout", b.nightKeys("2026-09-10", "2026-09-12"), ["2026-09-10", "2026-09-11"])
check("nightKeys single night", b.nightKeys("2026-09-10", "2026-09-11"), ["2026-09-10"])
check("nightKeys same day is empty", b.nightKeys("2026-09-10", "2026-09-10"), [])
check("month boundary", b.nightKeys("2026-01-30", "2026-02-02"), ["2026-01-30", "2026-01-31", "2026-02-01"])
check("leap day", b.nightKeys("2028-02-28", "2028-03-01"), ["2028-02-28", "2028-02-29"])
check("roundtrip key", b.toDateKey(b.fromDateKey("2026-11-01")), "2026-11-01")

// US DST: clocks go back 2026-11-01, forward 2026-03-08. A midnight-anchored
// implementation slips a day across these; noon-anchored must not.
console.log("— DST (TZ=America/New_York) —")
check("across fall-back", b.nightKeys("2026-10-31", "2026-11-03"), ["2026-10-31", "2026-11-01", "2026-11-02"])
check("across spring-forward", b.nightKeys("2026-03-07", "2026-03-10"), ["2026-03-07", "2026-03-08", "2026-03-09"])
check("nights across fall-back", b.nightsBetween("2026-10-31", "2026-11-03"), 3)

console.log("— pricing —")
const base = { checkIn: "2026-09-10", checkOut: "2026-09-12", guests: 2, transport: "own_4x4" }
const R = cfg.RATES
check("2 nights, 2 guests", b.quoteStay(base, R).total, 2 * cfg.RATES.perNight)
check(
  "2 nights, package-full group pays no extra",
  b.quoteStay({ ...base, guests: R.includedGuests }, R).total,
  2 * cfg.RATES.perNight,
)
check(
  "2 nights, 2 guests over the package",
  b.quoteStay({ ...base, guests: R.includedGuests + 2 }, R).total,
  2 * cfg.RATES.perNight + 2 * 2 * cfg.RATES.extraGuestPerNight,
)
check("advance is the set amount", b.splitPayment(50_000, R).advance, R.advance)
check("balance is the rest", b.splitPayment(50_000, R).balance, 50_000 - R.advance)
check("advance never exceeds the total", b.splitPayment(R.advance - 1, R).balance, 0)
check("transfer 4 guests = 1 vehicle", b.quoteStay({ ...base, guests: 4, transport: "estate_transfer" }, R).vehicles, 1)
check("transfer 5 guests = 2 vehicles", b.quoteStay({ ...base, guests: 5, transport: "estate_transfer" }, R).vehicles, 2)
check("hike is free", b.quoteStay({ ...base, transport: "hike" }, R).transfer, 0)

console.log("— availability colouring —")
const soon = { toMillis: () => Date.now() + 3600_000 }
const past = { toMillis: () => Date.now() - 3600_000 }
const future = b.toDateKey(new Date(Date.now() + 10 * 86400000))
check("empty day is available", b.dayStatus(future, {}), "available")
check("live hold is pending", b.dayStatus(future, { [future]: { date: future, status: "pending", bookingId: "x", holdExpiresAt: soon } }), "pending")
check("lapsed hold frees the day", b.dayStatus(future, { [future]: { date: future, status: "pending", bookingId: "x", holdExpiresAt: past } }), "available")
check("confirmed is booked", b.dayStatus(future, { [future]: { date: future, status: "booked", bookingId: "x", holdExpiresAt: null } }), "booked")
check("booked ignores expiry", b.dayStatus(future, { [future]: { date: future, status: "booked", bookingId: "x", holdExpiresAt: past } }), "booked")
check("yesterday is past", b.dayStatus(b.toDateKey(new Date(Date.now() - 86400000)), {}), "past")

console.log("— validateStay —")
const inDays = (n) => b.toDateKey(new Date(Date.now() + n * 86400000))
check("valid stay passes", b.validateStay({ checkIn: inDays(10), checkOut: inDays(12), guests: 2 }, {}), null)
check("reversed dates rejected", typeof b.validateStay({ checkIn: inDays(12), checkOut: inDays(10), guests: 2 }, {}), "string")
check("too many guests rejected", typeof b.validateStay({ checkIn: inDays(10), checkOut: inDays(12), guests: 99 }, {}), "string")
check("today rejected by lead time", typeof b.validateStay({ checkIn: b.todayKey(), checkOut: inDays(2), guests: 2 }, {}), "string")
check("beyond window rejected", typeof b.validateStay({ checkIn: inDays(400), checkOut: inDays(402), guests: 2 }, {}), "string")
check("over maxNights rejected", typeof b.validateStay({ checkIn: inDays(10), checkOut: inDays(40), guests: 2 }, {}), "string")

const held = inDays(11)
check(
  "booked night inside range rejected",
  typeof b.validateStay(
    { checkIn: inDays(10), checkOut: inDays(13), guests: 2 },
    { [held]: { date: held, status: "booked", bookingId: "x", holdExpiresAt: null } },
  ),
  "string",
)
const checkoutDay = inDays(12)
check(
  "booked night on checkout day is fine",
  b.validateStay(
    { checkIn: inDays(10), checkOut: checkoutDay, guests: 2 },
    { [checkoutDay]: { date: checkoutDay, status: "booked", bookingId: "x", holdExpiresAt: null } },
  ),
  null,
)

console.log("— plural —")
check("1 night", b.plural(1, "night"), "1 night")
check("3 nights", b.plural(3, "night"), "3 nights")

console.log(failures ? `\n${failures} FAILURE(S)` : "\nAll checks passed.")
process.exit(failures ? 1 : 0)
