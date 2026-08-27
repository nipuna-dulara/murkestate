import { SettingsProvider } from "@/components/settings-provider"

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SettingsProvider>{children}</SettingsProvider>
}
