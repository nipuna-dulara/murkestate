/**
 * Build-time configuration.
 *
 * RATES and BANK_DETAILS here are only the *seed* values. Once an admin saves
 * the settings form, the live copy lives in Firestore at `settings/booking`
 * and these become the fallback used before that doc loads (or if it is
 * missing). Read live values with `useSettings()`, never from here.
 *
 * Everything else in this file is genuinely build-time: changing it needs a
 * redeploy, and in the case of the limits, a matching edit to firestore.rules.
 */

export const CURRENCY = "LKR"

export const RATES = {
  /** Per night, for the whole site (not per guest). */
  perNight: 25_000,
  /** Charged once per booking. Set to 0 to disable. */
  cleaningFee: 0,
  /** Each guest beyond `includedGuests` adds this per night. */
  extraGuestPerNight: 5_000,
  includedGuests: 2,
  /** Return 4x4 transfer from the main road, per vehicle (max 4 guests). */
  transferPerVehicle: 7_500,
  transferSeatsPerVehicle: 4,
}

/**
 * One place that turns a number into money, with a fixed locale so the server
 * render and the browser render agree — a mismatch here is a hydration error.
 */
export function formatMoney(amount: number): string {
  return `${CURRENCY} ${amount.toLocaleString("en-US")}`
}

export const STAY = {
  minNights: 1,
  maxNights: 14,
  // 1 king + 1 queen + a 6-bed dormitory.
  maxGuests: 10,
  /** Guests cannot book a check-in closer than this many days away. */
  leadTimeDays: 1,
  /** How far ahead the calendar lets guests look. */
  bookingWindowDays: 365,
}

/**
 * How long an unconfirmed booking blocks its dates. After this the hold
 * lapses and the nights return to the pool, so an abandoned checkout does
 * not sit on the calendar forever.
 */
export const HOLD_HOURS = 72

/** Shown on the payment step. Replace with the estate's real account. */
export const BANK_DETAILS = {
  bankName: "Bank of Ceylon",
  branch: "Dehiowita",
  accountName: "Murk Estate (Pvt) Ltd",
  accountNumber: "0000 0000 0000",
  swift: "BCEYLKLX",
  reference: "Use your booking reference as the payment reference.",
}

export const CONTACT = {
  email: "nipunadulara@gmail.com",
  phone: "+94 71 872 6587",
  whatsapp: "94718726587",
  instagram: "https://www.instagram.com/murk_estate/",
  instagramHandle: "@murk_estate",
}

/** Receipt upload constraints — mirrored in storage.rules. */
export const RECEIPT = {
  maxBytes: 10 * 1024 * 1024,
  acceptedTypes: ["image/jpeg", "image/png", "image/heic", "image/webp", "application/pdf"],
  accept: "image/*,application/pdf",
}
