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
  /** Per night, for the whole site (not per guest): the package price. */
  perNight: 25_000,
  /** Charged once per booking. Set to 0 to disable. */
  cleaningFee: 0,
  /** Each guest beyond `includedGuests` adds this per night. */
  extraGuestPerNight: 5_000,
  includedGuests: 8,
  /**
   * Transferred to confirm a booking; the rest is paid on arrival. Capped at
   * the booking total. Not part of the quote, so firestore.rules ignore it.
   */
  advance: 8_000,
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
  // 1 king + 1 queen + a 6-bed dormitory. The package covers 8; 9 and 10 pay
  // the extra-guest rate.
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

/** Shown on the payment step. */
export const BANK_DETAILS = {
  bankName: "Hatton National Bank (HNB)",
  branch: "Pitigala",
  accountName: "Nuwk Perera",
  accountNumber: "187020103248",
  swift: "HBLILKLX",
  reference: "Use your booking reference as the payment reference.",
}

export const CONTACT = {
  email: "nipunadulara@gmail.com",
  /** Reservations & inquiries. */
  phone: "076 655 2292",
  /** The same number in international form, for wa.me and tel: links. */
  whatsapp: "94766552292",
  instagram: "https://www.instagram.com/murk_estate/",
  instagramHandle: "@murk_estate",
}

/** Receipt upload constraints — mirrored in storage.rules. */
export const RECEIPT = {
  maxBytes: 10 * 1024 * 1024,
  acceptedTypes: ["image/jpeg", "image/png", "image/heic", "image/webp", "application/pdf"],
  accept: "image/*,application/pdf",
}
