import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Our Story | Murk Nature Resort",
  description:
    "How Murk Nature Resort was built — from open grassland to terraces, a spring-fed pond and a private bungalow on the mountain.",
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
