/**
 * Security-rules tests. Run with:  npm run test:rules
 *
 * Boots the Firestore emulator, loads firestore.rules, and drives it as three
 * callers — an anonymous guest, a signed-in non-admin, and an admin — to prove
 * the rules allow what the app needs and refuse everything else.
 */
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing"
import {
  Timestamp,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  collection,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore"
import { getBytes, ref, uploadBytes } from "firebase/storage"
import { readFileSync } from "node:fs"

const env = await initializeTestEnvironment({
  projectId: "murkestate-rules-test",
  firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
  storage: { rules: readFileSync("storage.rules", "utf8"), host: "127.0.0.1", port: 9199 },
})

const ADMIN_UID = "admin-uid"
const RATES = {
  perNight: 25000,
  cleaningFee: 0,
  extraGuestPerNight: 5000,
  includedGuests: 2,
  transferPerVehicle: 7500,
  transferSeatsPerVehicle: 4,
}

/** A one-pixel JPEG stands in for a photographed bank slip. */
const slip = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 0x00, 0x43, 0x00, 0xff, 0xd9])

let passed = 0
let failed = 0

async function it(name, fn) {
  try {
    await fn()
    passed++
    console.log(`ok    ${name}`)
  } catch (err) {
    failed++
    console.log(`FAIL  ${name}\n        ${err.message.split("\n")[0]}`)
  }
}

/** Seed data written with rules bypassed, i.e. the state of a live project. */
async function seed({ withSettings = true } = {}) {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, "admins", ADMIN_UID), {})
    if (withSettings) {
      await setDoc(doc(db, "settings", "booking"), { rates: RATES, bank: { accountName: "Murk" } })
    }
  })
}

const guest = () => env.unauthenticatedContext().firestore()
const user = () => env.authenticatedContext("some-user").firestore()
const admin = () => env.authenticatedContext(ADMIN_UID).firestore()

const HOLD = () => Timestamp.fromMillis(Date.now() + 72 * 3600_000)

function bookingDoc(over = {}) {
  const nights = over.nights ?? ["2030-04-10", "2030-04-11"]
  const guests = over.guests ?? 2
  const transport = over.transport ?? "own_4x4"
  const extra = Math.max(0, guests - RATES.includedGuests)
  const vehicles = transport === "estate_transfer" ? Math.ceil(guests / RATES.transferSeatsPerVehicle) : 0
  const total =
    nights.length * RATES.perNight +
    nights.length * extra * RATES.extraGuestPerNight +
    (nights.length > 0 ? RATES.cleaningFee : 0) +
    vehicles * RATES.transferPerVehicle
  return {
    reference: "MK-ABC123",
    name: "Test Guest",
    email: "guest@example.com",
    phone: "+94771234567",
    guests,
    checkIn: "2030-04-10",
    checkOut: "2030-04-12",
    nights,
    transport,
    message: "",
    quote: { nights: nights.length, vehicles, accommodation: 0, extraGuests: 0, cleaning: 0, transfer: 0, total },
    status: "pending_payment",
    termsAcceptedAt: serverTimestamp(),
    holdExpiresAt: HOLD(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...over,
  }
}

const hold = (bookingId = "b1") => ({
  status: "pending",
  bookingId,
  holdExpiresAt: HOLD(),
  updatedAt: serverTimestamp(),
})

/* -------------------------------------------------------------------------- */

console.log("\n— settings —")
await seed()
await it("anyone may read the rate card", () =>
  assertSucceeds(getDoc(doc(guest(), "settings", "booking"))))
await it("a guest may NOT change the rate card", () =>
  assertFails(setDoc(doc(guest(), "settings", "booking"), { rates: { ...RATES, perNight: 1 } })))
await it("a signed-in non-admin may NOT change the rate card", () =>
  assertFails(setDoc(doc(user(), "settings", "booking"), { rates: { ...RATES, perNight: 1 } })))
await it("an admin may change the rate card", () =>
  assertSucceeds(setDoc(doc(admin(), "settings", "booking"), { rates: RATES, bank: {} })))

console.log("\n— staff list —")
await seed()
await it("nobody can promote themselves to admin", () =>
  assertFails(setDoc(doc(user(), "admins", "some-user"), {})))
await it("an admin cannot add another admin from the app", () =>
  assertFails(setDoc(doc(admin(), "admins", "someone-else"), {})))

console.log("\n— availability —")
await seed()
await it("anyone may read the calendar", () =>
  assertSucceeds(getDocs(collection(guest(), "availability"))))
await it("a guest may place a hold on a free night", () =>
  assertSucceeds(setDoc(doc(guest(), "availability", "2030-04-10"), hold())))
await it("a guest may NOT mark a night booked", () =>
  assertFails(setDoc(doc(guest(), "availability", "2030-04-11"), { ...hold(), status: "booked" })))
await it("a guest may NOT close a night", () =>
  assertFails(setDoc(doc(guest(), "availability", "2030-04-11"), { ...hold(), status: "closed" })))
await it("a guest may NOT hold a night for a year", () =>
  assertFails(
    setDoc(doc(guest(), "availability", "2030-04-11"), {
      ...hold(),
      holdExpiresAt: Timestamp.fromMillis(Date.now() + 365 * 86400_000),
    }),
  ))
await it("a guest may NOT backdate a hold to look already-expired-proof", () =>
  assertFails(
    setDoc(doc(guest(), "availability", "2030-04-11"), {
      ...hold(),
      holdExpiresAt: Timestamp.fromMillis(Date.now() - 1000),
    }),
  ))
await it("an admin may close a night", () =>
  assertSucceeds(
    setDoc(doc(admin(), "availability", "2030-05-01"), {
      status: "closed",
      bookingId: null,
      holdExpiresAt: null,
      updatedAt: serverTimestamp(),
    }),
  ))

await seed()
await env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "availability", "2030-06-01"), {
    status: "pending",
    bookingId: "other",
    holdExpiresAt: Timestamp.fromMillis(Date.now() + 3600_000),
    updatedAt: serverTimestamp(),
  })
  await setDoc(doc(ctx.firestore(), "availability", "2030-06-02"), {
    status: "pending",
    bookingId: "other",
    holdExpiresAt: Timestamp.fromMillis(Date.now() - 3600_000),
    updatedAt: serverTimestamp(),
  })
  await setDoc(doc(ctx.firestore(), "availability", "2030-06-03"), {
    status: "booked",
    bookingId: "other",
    holdExpiresAt: null,
    updatedAt: serverTimestamp(),
  })
})
await it("a guest may NOT steal a live hold", () =>
  assertFails(setDoc(doc(guest(), "availability", "2030-06-01"), hold("mine"))))
await it("a guest MAY take over a lapsed hold", () =>
  assertSucceeds(setDoc(doc(guest(), "availability", "2030-06-02"), hold("mine"))))
await it("a guest may NOT overwrite a confirmed booking's night", () =>
  assertFails(setDoc(doc(guest(), "availability", "2030-06-03"), hold("mine"))))
await it("a guest may NOT delete a night", () =>
  assertFails(deleteDoc(doc(guest(), "availability", "2030-06-03"))))
await it("an admin may delete a night", () =>
  assertSucceeds(deleteDoc(doc(admin(), "availability", "2030-06-03"))))

console.log("\n— creating a booking —")
await seed()
await it("a guest may create a well-formed booking", () =>
  assertSucceeds(setDoc(doc(guest(), "bookings", "b1"), bookingDoc())))
await it("a guest may NOT under-pay by tampering with the total", () =>
  assertFails(
    setDoc(doc(guest(), "bookings", "b2"), bookingDoc({ quote: { total: 1 } })),
  ))
await it("a guest may NOT hold fewer nights than the stay spans", () =>
  assertFails(setDoc(doc(guest(), "bookings", "b3"), bookingDoc({ nights: ["2030-04-10"] }))))
await it("a guest may NOT send a nights list that starts elsewhere", () =>
  assertFails(
    setDoc(doc(guest(), "bookings", "b4"), bookingDoc({ nights: ["2030-04-11", "2030-04-12"] })),
  ))
await it("a guest may NOT create a booking already confirmed", () =>
  assertFails(setDoc(doc(guest(), "bookings", "b5"), bookingDoc({ status: "confirmed" }))))
await it("a guest may NOT backdate createdAt", () =>
  assertFails(
    setDoc(doc(guest(), "bookings", "b6"), bookingDoc({ createdAt: Timestamp.fromMillis(0) })),
  ))
await it("a guest may NOT exceed the guest cap", () =>
  assertFails(setDoc(doc(guest(), "bookings", "b7"), bookingDoc({ guests: 11 }))))
await it("a full house of 10 is accepted", () =>
  assertSucceeds(setDoc(doc(guest(), "bookings", "b7b"), bookingDoc({ guests: 10 }))))
await it("a guest may NOT send a junk email", () =>
  assertFails(setDoc(doc(guest(), "bookings", "b8"), bookingDoc({ email: "not-an-email" }))))
await it("a guest may NOT sneak in an extra field", () =>
  assertFails(setDoc(doc(guest(), "bookings", "b9"), bookingDoc({ isVip: true }))))
await it("a guest may NOT depart before arriving", () =>
  assertFails(
    setDoc(
      doc(guest(), "bookings", "b10"),
      bookingDoc({ checkIn: "2030-04-12", checkOut: "2030-04-10" }),
    ),
  ))
await it("a correct 5-guest transfer booking is accepted", () =>
  assertSucceeds(
    setDoc(
      doc(guest(), "bookings", "b11"),
      bookingDoc({ guests: 5, transport: "estate_transfer" }),
    ),
  ))
await it("a 5-guest transfer booking priced for 1 vehicle is refused", () =>
  assertFails(
    setDoc(
      doc(guest(), "bookings", "b12"),
      bookingDoc({
        guests: 5,
        transport: "estate_transfer",
        quote: { total: 2 * RATES.perNight + 2 * 3 * RATES.extraGuestPerNight + RATES.transferPerVehicle },
      }),
    ),
  ))

console.log("\n— booking with no settings doc yet —")
await seed({ withSettings: false })
await it("a fresh project still accepts bookings", () =>
  assertSucceeds(setDoc(doc(guest(), "bookings", "b13"), bookingDoc())))

console.log("\n— reading bookings —")
await seed()
await env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "bookings", "b1"), bookingDoc())
})
await it("a guest with the id may read their own booking", () =>
  assertSucceeds(getDoc(doc(guest(), "bookings", "b1"))))
await it("a guest may NOT list every booking", () =>
  assertFails(getDocs(collection(guest(), "bookings"))))
await it("a signed-in non-admin may NOT list every booking", () =>
  assertFails(getDocs(collection(user(), "bookings"))))
await it("an admin may list every booking", () =>
  assertSucceeds(getDocs(collection(admin(), "bookings"))))

console.log("\n— updating a booking —")
await seed()
await env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "bookings", "b1"), bookingDoc())
  await setDoc(doc(ctx.firestore(), "bookings", "done"), bookingDoc({ status: "confirmed" }))
})
await it("a guest may attach their receipt", () =>
  assertSucceeds(
    updateDoc(doc(guest(), "bookings", "b1"), {
      receiptPath: "receipts/b1/slip.jpg",
      receiptName: "slip.jpg",
      receiptUploadedAt: serverTimestamp(),
      status: "under_review",
      updatedAt: serverTimestamp(),
    }),
  ))
await it("a guest may NOT point at another booking's receipt path", () =>
  assertFails(
    updateDoc(doc(guest(), "bookings", "b1"), {
      receiptPath: "receipts/someone-else/slip.jpg",
      receiptName: "slip.jpg",
      receiptUploadedAt: serverTimestamp(),
      status: "under_review",
      updatedAt: serverTimestamp(),
    }),
  ))
await it("a guest may NOT confirm their own booking", () =>
  assertFails(updateDoc(doc(guest(), "bookings", "b1"), { status: "confirmed" })))
await it("a guest may NOT cut their own price", () =>
  assertFails(updateDoc(doc(guest(), "bookings", "b1"), { quote: { total: 1 } })))
await it("a guest may NOT move their own dates", () =>
  assertFails(updateDoc(doc(guest(), "bookings", "b1"), { checkIn: "2030-07-01" })))
await it("a guest may NOT re-open a confirmed booking with a new receipt", () =>
  assertFails(
    updateDoc(doc(guest(), "bookings", "done"), {
      receiptPath: "receipts/done/slip.jpg",
      receiptName: "slip.jpg",
      receiptUploadedAt: serverTimestamp(),
      status: "under_review",
      updatedAt: serverTimestamp(),
    }),
  ))
await it("a guest may NOT delete a booking", () =>
  assertFails(deleteDoc(doc(guest(), "bookings", "b1"))))
await it("an admin may confirm a booking", () =>
  assertSucceeds(updateDoc(doc(admin(), "bookings", "b1"), { status: "confirmed" })))
await it("an admin may re-price and move a booking", () =>
  assertSucceeds(
    updateDoc(doc(admin(), "bookings", "b1"), {
      checkIn: "2030-08-01",
      checkOut: "2030-08-05",
      quote: { total: 1 },
      priceOverridden: true,
    }),
  ))
await it("an admin may delete a booking", () =>
  assertSucceeds(deleteDoc(doc(admin(), "bookings", "b1"))))

console.log("\n— receipts in storage —")
await seed()
await env.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "bookings", "b1"), bookingDoc())
  await uploadBytes(ref(ctx.storage(), "receipts/b1/existing.jpg"), slip, { contentType: "image/jpeg" })
})
await it("a guest may upload a slip for a real booking", () =>
  assertSucceeds(
    uploadBytes(ref(env.unauthenticatedContext().storage(), "receipts/b1/slip.jpg"), slip, {
      contentType: "image/jpeg",
    }),
  ))
await it("a guest may upload a PDF slip", () =>
  assertSucceeds(
    uploadBytes(ref(env.unauthenticatedContext().storage(), "receipts/b1/slip.pdf"), slip, {
      contentType: "application/pdf",
    }),
  ))
await it("a guest may NOT upload under a booking id that does not exist", () =>
  assertFails(
    uploadBytes(ref(env.unauthenticatedContext().storage(), "receipts/nope/slip.jpg"), slip, {
      contentType: "image/jpeg",
    }),
  ))
await it("a guest may NOT upload an executable dressed as a receipt", () =>
  assertFails(
    uploadBytes(ref(env.unauthenticatedContext().storage(), "receipts/b1/x.sh"), slip, {
      contentType: "application/x-sh",
    }),
  ))
await it("a guest may NOT dump files elsewhere in the bucket", () =>
  assertFails(
    uploadBytes(ref(env.unauthenticatedContext().storage(), "junk/x.jpg"), slip, {
      contentType: "image/jpeg",
    }),
  ))
await it("a guest may NOT read a receipt back", () =>
  assertFails(getBytes(ref(env.unauthenticatedContext().storage(), "receipts/b1/existing.jpg"))))
await it("a signed-in non-admin may NOT read a receipt", () =>
  assertFails(getBytes(ref(env.authenticatedContext("some-user").storage(), "receipts/b1/existing.jpg"))))
await it("an admin may read a receipt", () =>
  assertSucceeds(getBytes(ref(env.authenticatedContext(ADMIN_UID).storage(), "receipts/b1/existing.jpg"))))
await it("a guest may NOT overwrite a filed receipt", () =>
  assertFails(
    uploadBytes(ref(env.unauthenticatedContext().storage(), "receipts/b1/existing.jpg"), slip, {
      contentType: "image/jpeg",
    }),
  ))

console.log("\n— everything else —")
await seed()
await it("an unlisted collection is closed to guests", () =>
  assertFails(setDoc(doc(guest(), "whatever", "x"), { a: 1 })))
await it("an unlisted collection is closed to admins too", () =>
  assertFails(setDoc(doc(admin(), "whatever", "x"), { a: 1 })))

await env.cleanup()
console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
