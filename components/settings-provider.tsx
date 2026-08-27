"use client"

import { createContext, useContext, useEffect, useState } from "react"

import {
  type BookingSettings,
  DEFAULT_SETTINGS,
  subscribeToSettings,
} from "@/lib/settings"

interface SettingsContextValue {
  settings: BookingSettings
  /** False until the Firestore doc has been read at least once. */
  loaded: boolean
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loaded: false,
})

/**
 * Wraps the booking pages so rates and bank details come from Firestore rather
 * than the bundle. Renders with the build-time defaults on first paint, then
 * swaps to the live values — so a page never blocks on the network to show a
 * price, and an admin's edit reaches every open tab without a redeploy.
 */
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<BookingSettings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    return subscribeToSettings(
      (next) => {
        setSettings(next)
        setLoaded(true)
      },
      () => setLoaded(true), // fall back to defaults; the page still works
    )
  }, [])

  return <SettingsContext.Provider value={{ settings, loaded }}>{children}</SettingsContext.Provider>
}

export function useSettings() {
  return useContext(SettingsContext)
}

/** Shorthand for the common case. */
export function useRates() {
  return useSettings().settings.rates
}
