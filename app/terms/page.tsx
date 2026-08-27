"use client"

import Link from "next/link"
import { AlertTriangle } from "lucide-react"

import { Footer } from "@/components/footer"
import { Navigation } from "@/components/navigation"
import { CONTACT } from "@/lib/booking-config"
import { useRates } from "@/components/settings-provider"
import { ACKNOWLEDGEMENTS, TERMS_LAST_UPDATED, buildTermsSections } from "@/lib/terms"

export default function TermsPage() {
  // Live rates, so the money quoted in section 2 and 4 tracks the admin form.
  const sections = buildTermsSections(useRates())

  return (
    <main className="bg-cream text-navy min-h-screen">
      <Navigation />

      <section className="pt-32 pb-16 md:pt-40 px-6 md:px-12 lg:px-20">
        <div className="max-w-3xl mx-auto">
          <p className="text-sm tracking-[0.3em] uppercase text-muted-foreground mb-4">
            The small print
          </p>
          <h1 className="font-serif text-4xl md:text-6xl mb-6">Terms &amp; Conditions</h1>
          <p className="text-muted-foreground">Last updated {TERMS_LAST_UPDATED}</p>
        </div>
      </section>

      {/* The three points guests must acknowledge at booking */}
      <section className="pb-16 px-6 md:px-12 lg:px-20">
        <div className="max-w-3xl mx-auto">
          <div className="border border-amber-600/40 bg-amber-400/10">
            <div className="flex items-start gap-3 px-6 py-5 border-b border-amber-600/30">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
              <h2 className="font-serif text-lg">The three things that matter most</h2>
            </div>
            <ol className="divide-y divide-amber-600/20">
              {ACKNOWLEDGEMENTS.map((item, index) => (
                <li key={item.id} className="px-6 py-5 flex gap-4">
                  <span className="font-serif text-2xl text-amber-700/60 leading-none">
                    {index + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{item.label}</span>
                    <span className="block text-sm text-muted-foreground mt-1.5 leading-relaxed">
                      {item.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="pb-24 md:pb-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-3xl mx-auto space-y-14">
          {sections.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="font-serif text-2xl md:text-3xl mb-5">{section.title}</h2>
              <div className="space-y-4">
                {section.body.map((paragraph, index) => (
                  <p key={index} className="text-muted-foreground leading-relaxed">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-10 border-t border-border">
            <h2 className="font-serif text-2xl mb-4">Questions</h2>
            <p className="text-muted-foreground leading-relaxed">
              If anything here is unclear — especially about access, mobility or safety — ask us
              before you book, not after.{" "}
              <a href={`mailto:${CONTACT.email}`} className="underline hover:text-foreground">
                {CONTACT.email}
              </a>{" "}
              or{" "}
              <a
                href={`https://wa.me/${CONTACT.whatsapp}`}
                className="underline hover:text-foreground"
              >
                {CONTACT.phone}
              </a>
              .
            </p>
            <Link
              href="/reserve"
              className="inline-block mt-8 px-8 py-3 text-sm tracking-widest uppercase bg-navy text-white hover:opacity-85 transition-opacity"
            >
              Check availability
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
