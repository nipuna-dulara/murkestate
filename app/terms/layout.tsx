import type { Metadata } from "next"

import { SettingsProvider } from "@/components/settings-provider"

export const metadata: Metadata = {
  title: "Terms & Conditions | Murk Nature Resort",
  description:
    "Safety, mountain 4x4 access, the advance payment and cancellation policy, and what a stay at Murk Nature Resort does and does not include.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SettingsProvider>{children}</SettingsProvider>
}
