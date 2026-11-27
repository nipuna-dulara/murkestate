"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { ExternalLink } from "lucide-react"

import { BookingFlow } from "@/components/booking/booking-flow"
import { Footer } from "@/components/footer"
import { Navigation } from "@/components/navigation"
import { CONTACT, STAY, formatMoney } from "@/lib/booking-config"
import { useRates } from "@/components/settings-provider"
import { plural } from "@/lib/bookings"

const images = {
  hero: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
}

export default function ReservePage() {
  const RATES = useRates()

  return (
    <main className="bg-cream text-navy min-h-screen">
      <Navigation />

      {/* Hero */}
      <section className="relative h-[50vh] overflow-hidden">
        <Image src={images.hero} alt="Murk Nature Resort at night" fill priority className="object-cover" />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <p className="text-sm tracking-[0.3em] uppercase mb-4 text-white/80">Reservations</p>
            <h1 className="font-serif text-4xl md:text-6xl tracking-wide text-white">
              Plan your escape
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Booking engine */}
      <section className="py-20 md:py-28 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl mb-4">Check the calendar</h2>
            <p className="text-muted-foreground max-w-2xl leading-relaxed">
              Pick your nights, tell us who is coming and how you plan to get up the mountain, then
              pay the {formatMoney(RATES.advance)} advance by bank transfer — the rest is paid on
              arrival. We check every receipt by hand, so a booking becomes firm once we have
              confirmed it — usually within a day.
            </p>
          </motion.div>

          <BookingFlow />

          <p className="text-sm text-muted-foreground mt-8 text-center">
            Already booked and need to send your receipt? Open the booking link we gave you, or{" "}
            <Link href="/booking" className="underline hover:text-foreground">
              find your booking
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Rate information */}
      <section className="py-16 px-6 md:px-12 lg:px-20 bg-secondary">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-sm tracking-widest uppercase text-muted-foreground mb-2">
                Package price
              </p>
              <p className="font-serif text-3xl">
                {formatMoney(RATES.perNight)}
              </p>
              <p className="text-sm text-muted-foreground">
                per night, up to {plural(RATES.includedGuests, "guest")}
              </p>
            </div>
            <div>
              <p className="text-sm tracking-widest uppercase text-muted-foreground mb-2">
                Advance to confirm
              </p>
              <p className="font-serif text-3xl">{formatMoney(RATES.advance)}</p>
              <p className="text-sm text-muted-foreground">balance paid on arrival</p>
            </div>
            <div>
              <p className="text-sm tracking-widest uppercase text-muted-foreground mb-2">
                Capacity
              </p>
              <p className="font-serif text-3xl">{plural(STAY.maxGuests, "guest")}</p>
              <p className="text-sm text-muted-foreground">maximum occupancy</p>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-10 max-w-2xl mx-auto">
            {RATES.extraGuestPerNight > 0 &&
              `Beyond ${plural(RATES.includedGuests, "guest")}, each extra guest is ${formatMoney(RATES.extraGuestPerNight)} per night. `}
            Food is not included — bring your own
            and use our fully equipped kitchen. 4WD transport is not included in the package: our
            transfer is {formatMoney(RATES.transferPerVehicle)} per vehicle, up to{" "}
            {plural(RATES.transferSeatsPerVehicle, "guest")}. The advance is non-refundable for
            cancellations made less than 7 days before arrival. Full details in our{" "}
            <Link href="/terms" className="underline hover:text-foreground">
              terms and conditions
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Contact */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-sm tracking-[0.3em] uppercase text-muted-foreground mb-6">Contact</p>
            <h2 className="font-serif text-3xl md:text-4xl mb-8">
              Questions? We&apos;re here to help.
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h3 className="font-serif text-lg mb-2">Email</h3>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {CONTACT.email}
                </a>
              </div>
              <div>
                <h3 className="font-serif text-lg mb-2">Phone</h3>
                <a
                  href={`tel:+${CONTACT.whatsapp}`}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {CONTACT.phone}
                </a>
              </div>
              <div>
                <h3 className="font-serif text-lg mb-2">WhatsApp</h3>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {CONTACT.phone}
                </a>
              </div>
            </div>

            {/* <p className="text-sm text-muted-foreground mt-12">
              Prefer a third-party platform? You can also find us{" "}
              <a
                href="https://www.booking.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline hover:text-foreground"
              >
                on Booking.com <ExternalLink className="w-3 h-3" />
              </a>
              .
            </p> */}
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
