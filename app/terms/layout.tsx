import type { Metadata } from "next"

import { SettingsProvider } from "@/components/settings-provider"

export const metadata: Metadata = {
  title: "Terms & Conditions | Murk Estate",
  description:
    "Safety, mountain 4x4 access, and what an outstanding luxury glamping experience at Murk Estate does and does not include.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SettingsProvider>{children}</SettingsProvider>
}
