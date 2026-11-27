"use client"

import { useEffect, useState } from "react"
import { Check, Loader2, RotateCcw } from "lucide-react"

import { useSettings } from "@/components/settings-provider"
import { CURRENCY, formatMoney } from "@/lib/booking-config"
import { describeFirebaseError } from "@/lib/bookings"
import { type BankDetails, type BookingSettings, type Rates, saveSettings } from "@/lib/settings"

const RATE_FIELDS: { key: keyof Rates; label: string; hint: string; money: boolean }[] = [
  { key: "perNight", label: "Per night", hint: "The base rate for the whole site", money: true },
  {
    key: "includedGuests",
    label: "Guests included",
    hint: "How many the base rate covers",
    money: false,
  },
  {
    key: "extraGuestPerNight",
    label: "Extra guest, per night",
    hint: "Charged for each guest beyond the included count",
    money: true,
  },
  { key: "cleaningFee", label: "Cleaning fee", hint: "Once per booking. 0 disables it", money: true },
  {
    key: "transferPerVehicle",
    label: "4x4 transfer, per vehicle",
    hint: "Return trip from the main road",
    money: true,
  },
  {
    key: "transferSeatsPerVehicle",
    label: "Seats per transfer vehicle",
    hint: "Guests are split across vehicles by this",
    money: false,
  },
  {
    key: "advance",
    label: "Advance to confirm",
    hint: "What guests transfer to confirm a booking. The rest is paid on arrival",
    money: true,
  },
]

const BANK_FIELDS: { key: keyof BankDetails; label: string; wide?: boolean }[] = [
  { key: "accountName", label: "Account name" },
  { key: "accountNumber", label: "Account number" },
  { key: "bankName", label: "Bank" },
  { key: "branch", label: "Branch" },
  { key: "swift", label: "SWIFT / BIC" },
  { key: "reference", label: "Note shown under the account", wide: true },
]

const inputClass =
  "w-full bg-input border border-border px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"

export function AdminSettingsForm({ email }: { email: string }) {
  const { settings, loaded } = useSettings()
  const [draft, setDraft] = useState<BookingSettings>(settings)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  // Adopt values arriving from Firestore, but never clobber unsaved typing.
  useEffect(() => {
    if (!dirty) setDraft(settings)
  }, [settings, dirty])

  function setRate(key: keyof Rates, raw: string) {
    const value = raw === "" ? 0 : Number(raw)
    if (!Number.isFinite(value) || value < 0) return
    setDirty(true)
    setSaved(false)
    setDraft((d) => ({ ...d, rates: { ...d.rates, [key]: value } }))
  }

  function setBank(key: keyof BankDetails, value: string) {
    setDirty(true)
    setSaved(false)
    setDraft((d) => ({ ...d, bank: { ...d.bank, [key]: value } }))
  }

  async function handleSave() {
    setSaving(true)
    setError("")
    try {
      await saveSettings(draft, email)
      setDirty(false)
      setSaved(true)
    } catch (err) {
      setError(describeFirebaseError(err, "Could not save these settings."))
    } finally {
      setSaving(false)
    }
  }

  const roundedRates = Object.values(draft.rates).every((value) => Number.isInteger(value))

  return (
    <div className="bg-card border border-border p-6 md:p-8">
      <div className="grid lg:grid-cols-2 gap-10">
        {/* Rates */}
        <div>
          <h3 className="font-serif text-xl mb-1">Rate card</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Applies to new bookings and to any booking you re-price. Existing bookings keep the
            total they were quoted.
          </p>

          <div className="space-y-4">
            {RATE_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`rate-${field.key}`}
                  className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5"
                >
                  {field.label}
                  {field.money && <span className="ml-2 opacity-60">{CURRENCY}</span>}
                </label>
                <input
                  id={`rate-${field.key}`}
                  type="number"
                  min={0}
                  step={field.money ? 500 : 1}
                  value={draft.rates[field.key]}
                  onChange={(e) => setRate(field.key, e.target.value)}
                  className={inputClass}
                />
                <p className="text-xs text-muted-foreground mt-1">{field.hint}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 px-4 py-3 bg-secondary text-sm">
            <p className="text-muted-foreground text-xs tracking-widest uppercase mb-2">
              A 2-night stay for 4, with transfer
            </p>
            <p className="font-serif text-2xl">
              {formatMoney(
                2 * draft.rates.perNight +
                  2 * Math.max(0, 4 - draft.rates.includedGuests) * draft.rates.extraGuestPerNight +
                  draft.rates.cleaningFee +
                  Math.ceil(4 / Math.max(1, draft.rates.transferSeatsPerVehicle)) *
                    draft.rates.transferPerVehicle,
              )}
            </p>
          </div>
        </div>

        {/* Bank */}
        <div>
          <h3 className="font-serif text-xl mb-1">Bank transfer details</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Shown to every guest under their bill, with copy buttons. Check these carefully — a
            wrong digit here sends money to the wrong place.
          </p>

          <div className="space-y-4">
            {BANK_FIELDS.map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`bank-${field.key}`}
                  className="block text-xs tracking-widest uppercase text-muted-foreground mb-1.5"
                >
                  {field.label}
                </label>
                {field.wide ? (
                  <textarea
                    id={`bank-${field.key}`}
                    rows={2}
                    value={draft.bank[field.key]}
                    onChange={(e) => setBank(field.key, e.target.value)}
                    className={`${inputClass} resize-none`}
                  />
                ) : (
                  <input
                    id={`bank-${field.key}`}
                    type="text"
                    value={draft.bank[field.key]}
                    onChange={(e) => setBank(field.key, e.target.value)}
                    className={inputClass}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {!roundedRates && (
        <p className="mt-8 px-5 py-4 text-sm border border-amber-600/40 bg-amber-400/15 text-amber-950">
          Keep rates as whole numbers. Firestore rules recheck each total against this rate card,
          and fractions can round differently on the two sides and reject good bookings.
        </p>
      )}

      {error && (
        <p className="mt-8 px-5 py-4 text-sm border border-red-600/40 bg-red-500/10 text-red-900 whitespace-pre-line">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 mt-8 pt-6 border-t border-border">
        <p className="text-sm text-muted-foreground flex-1 min-w-[12rem]">
          {!loaded
            ? "Loading the saved settings…"
            : saved
              ? "Saved. Every open page has the new values already."
              : dirty
                ? "Unsaved changes."
                : settings.updatedAt
                  ? `Last changed ${settings.updatedAt.toDate().toLocaleString("en-GB")}${
                      settings.updatedBy ? ` by ${settings.updatedBy}` : ""
                    }`
                  : "Never saved — guests are seeing the built-in defaults."}
        </p>

        {dirty && (
          <button
            type="button"
            onClick={() => {
              setDraft(settings)
              setDirty(false)
              setError("")
            }}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm tracking-widest uppercase border border-border hover:bg-secondary transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Discard
          </button>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !dirty}
          className="inline-flex items-center gap-2 px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 disabled:opacity-30 transition-opacity"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving…
            </>
          ) : saved ? (
            <>
              <Check className="w-4 h-4" /> Saved
            </>
          ) : (
            "Save settings"
          )}
        </button>
      </div>
    </div>
  )
}
