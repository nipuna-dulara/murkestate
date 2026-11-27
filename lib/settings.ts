import { type Timestamp, doc, getDoc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore"

import { db } from "@/lib/firebase"
import { BANK_DETAILS, RATES } from "@/lib/booking-config"

/**
 * Rates and bank details the estate can change without a redeploy. They live
 * in one document — `settings/booking` — which is world-readable (a guest has
 * to see the price and the account to pay into) and admin-writable.
 */

export interface Rates {
  perNight: number
  cleaningFee: number
  extraGuestPerNight: number
  includedGuests: number
  transferPerVehicle: number
  transferSeatsPerVehicle: number
  /** What a guest transfers to confirm; the balance is paid on arrival. */
  advance: number
}

export interface BankDetails {
  bankName: string
  branch: string
  accountName: string
  accountNumber: string
  swift: string
  reference: string
}

export interface BookingSettings {
  rates: Rates
  bank: BankDetails
  updatedAt?: Timestamp | null
  updatedBy?: string
}

/** Used until the Firestore doc loads, and if it has never been saved. */
export const DEFAULT_SETTINGS: BookingSettings = { rates: { ...RATES }, bank: { ...BANK_DETAILS } }

function settingsRef() {
  return doc(db, "settings", "booking")
}

/**
 * Field-by-field merge rather than a straight cast: a settings doc written by
 * an older version of the form would otherwise leave new fields undefined and
 * turn every price into NaN.
 */
function normalise(data: Record<string, unknown> | undefined): BookingSettings {
  const rates = (data?.rates ?? {}) as Partial<Rates>
  const bank = (data?.bank ?? {}) as Partial<BankDetails>

  const num = (value: unknown, fallback: number) =>
    typeof value === "number" && Number.isFinite(value) ? value : fallback
  const str = (value: unknown, fallback: string) =>
    typeof value === "string" && value.trim() ? value : fallback

  return {
    rates: {
      perNight: num(rates.perNight, RATES.perNight),
      cleaningFee: num(rates.cleaningFee, RATES.cleaningFee),
      extraGuestPerNight: num(rates.extraGuestPerNight, RATES.extraGuestPerNight),
      includedGuests: num(rates.includedGuests, RATES.includedGuests),
      transferPerVehicle: num(rates.transferPerVehicle, RATES.transferPerVehicle),
      transferSeatsPerVehicle: num(rates.transferSeatsPerVehicle, RATES.transferSeatsPerVehicle),
      advance: num(rates.advance, RATES.advance),
    },
    bank: {
      bankName: str(bank.bankName, BANK_DETAILS.bankName),
      branch: str(bank.branch, BANK_DETAILS.branch),
      accountName: str(bank.accountName, BANK_DETAILS.accountName),
      accountNumber: str(bank.accountNumber, BANK_DETAILS.accountNumber),
      swift: str(bank.swift, BANK_DETAILS.swift),
      reference: str(bank.reference, BANK_DETAILS.reference),
    },
    updatedAt: (data?.updatedAt as Timestamp) ?? null,
    updatedBy: typeof data?.updatedBy === "string" ? data.updatedBy : "",
  }
}

export function subscribeToSettings(
  onChange: (settings: BookingSettings) => void,
  onError?: (error: Error) => void,
) {
  return onSnapshot(
    settingsRef(),
    (snap) => onChange(normalise(snap.data())),
    (error) => onError?.(error),
  )
}

export async function getSettingsOnce(): Promise<BookingSettings> {
  const snap = await getDoc(settingsRef())
  return normalise(snap.data())
}

/** Admin-only, enforced in firestore.rules. */
export async function saveSettings(next: BookingSettings, updatedBy: string): Promise<void> {
  await setDoc(settingsRef(), {
    rates: next.rates,
    bank: next.bank,
    updatedAt: serverTimestamp(),
    updatedBy,
  })
}
