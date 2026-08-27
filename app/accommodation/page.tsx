"use client"

import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Check, Mountain } from "lucide-react"

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { useRates } from "@/components/settings-provider"
import { STAY, formatMoney } from "@/lib/booking-config"
import { plural } from "@/lib/bookings"

const images = {
  hero: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
  pool: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_9917%202.JPG-SuFTBvzuFQLm1tx94LnMt0vJPQMhdI.jpeg",
  sunset: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0770-8tzaMiTXBWhiOW7Xg6YndsosFa9b4N.jpg",
  mountainView: "/photos/mountain-view-dawn.jpg",
  bonfire: "/photos/bonfire.jpg",
}

const inclusions = [
  "Breakfast made with local and seasonal ingredients",
  "Ceylon tea and coffee through the day",
  "Evening bonfire and BBQ",
  "Hot water in every bathroom",
  "Access to the gardens and the grounds",
  "Solar power, with the quiet that comes with it",
  "Help planning walks and local trips",
  "Housekeeping during your stay",
]

const rooms = [
  {
    name: "The Mountain View Room",
    image: images.mountainView,
    description:
      "Wake to the hills coming out of the mist. Tall shuttered windows open onto the valley, and on a clear morning the light arrives pink before the sun does.",
    features: ["King size bed", "Attached bathroom", "Mountain and valley views", "Sleeps 2"],
  },
  {
    name: "The Garden Room",
    image: images.pool,
    description:
      "A quieter corner of the estate, opening straight onto the garden. Soft light, birdsong from first thing, and a few steps to the pool and the fire pit.",
    features: ["Queen size bed", "Attached bathroom", "Direct garden access", "Sleeps 2"],
  },
  {
    name: "The Dormitory",
    image: images.sunset,
    description:
      "Built for groups travelling together — friends, families, climbers heading up early. Simple, comfortable and companionable, with the same view everyone else gets.",
    features: ["Sleeps up to 6", "Shared bathroom", "Best for groups", "Bring your own quiet"],
  },
]

export default function AccommodationPage() {
  const rates = useRates()

  return (
    <main className="bg-cream text-navy">
      <Navigation />

      {/* Hero */}
      <section className="relative h-[70vh] overflow-hidden">
        <Image src={images.hero} alt="Murk Estate at night" fill priority className="object-cover" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-white"
          >
            <p className="text-sm tracking-[0.3em] uppercase mb-4 opacity-80">Accommodation</p>
            <h1 className="font-serif italic text-4xl md:text-6xl lg:text-7xl tracking-wide text-balance">
              Rooms on the mountain
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p
            className="text-lg md:text-xl text-navy/70 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Murk Estate sits high on a ridge above Dehiowita, reached by a mountain track and not
            much else. There are three places to sleep — a king room facing the mountains, a queen
            room opening onto the garden, and a dormitory for groups — taking eight to ten guests
            in all. Every room has a real bed, proper linen and hot water. What it does not have is
            a lobby, a lift or a concierge. This is an outstanding luxury glamping experience, not a
            hotel: the comfort is real, and so is the mountain it is built on.
          </motion.p>
        </div>
      </section>

      {/* Rooms */}
      <section className="px-6 md:px-12 lg:px-20 pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <motion.p
              className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              Rooms
            </motion.p>
            <motion.h2
              className="font-serif italic text-3xl md:text-5xl text-navy"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              Three ways to stay
            </motion.h2>
          </div>

          <div className="space-y-24">
            {rooms.map((room, index) => (
              <motion.div
                key={room.name}
                className="grid md:grid-cols-2 gap-12 items-center"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className={`relative aspect-[4/3] ${index % 2 === 1 ? "md:order-2" : ""}`}>
                  <Image src={room.image} alt={room.name} fill className="object-cover" />
                </div>
                <div className={index % 2 === 1 ? "md:order-1" : ""}>
                  <h3 className="font-serif italic text-2xl md:text-3xl mb-4 text-navy">
                    {room.name}
                  </h3>
                  <p className="text-navy/70 leading-relaxed mb-6">{room.description}</p>
                  <ul className="space-y-2">
                    {room.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-sm text-navy/60">
                        <Check className="w-4 h-4 text-navy shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Getting here — the road, shown rather than described */}
      <section
        id="getting-here"
        className="scroll-mt-20 py-24 md:py-32 px-6 md:px-12 lg:px-20 bg-navy text-white"
      >
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-sm tracking-[0.3em] uppercase text-white/50 mb-6">Getting here</p>
            <h2 className="font-serif italic text-3xl md:text-5xl mb-6">
              <Mountain className="inline w-8 h-8 mr-3 -mt-2" />
              The road is the first part
            </h2>
            <p className="text-white/70 leading-relaxed mb-4">
              This is the track up to the estate, filmed on the way. In the wet the stream runs
              across the rock and the last stretch turns to running water. A car, a van or a tuk-tuk
              will not make it, and we cannot tow one that tries.
            </p>
            <p className="text-white/70 leading-relaxed mb-8">
              Come in a genuine high-clearance 4x4, walk up from the bottom in daylight, or book our
              transfer at {formatMoney(rates.transferPerVehicle)} per vehicle for up to{" "}
              {plural(rates.transferSeatsPerVehicle, "guest")}. Decide before you book, not at the
              turn-off.
            </p>
            <Link
              href="/terms#access"
              className="inline-block px-8 py-3 border border-white text-sm tracking-widest uppercase hover:bg-white hover:text-navy transition-colors"
            >
              Read the access terms
            </Link>
          </motion.div>

          <motion.div
            className="relative mx-auto w-full max-w-sm"
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            {/* preload="none" so the clip costs nothing until it is asked for */}
            <video
              className="w-full aspect-[9/16] object-cover bg-black"
              controls
              playsInline
              preload="none"
              poster="/videos/mountain-road-poster.jpg"
            >
              <source src="/videos/mountain-road.mp4" type="video/mp4" />
              Your browser cannot play this video. It shows the mountain track up to the estate,
              with a stream running over the rock.
            </video>
            <p className="text-xs text-white/50 mt-3 text-center">
              The access track after rain — Murk Estate, Dehiowita
            </p>
          </motion.div>
        </div>
      </section>

      {/* Inclusions */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20 bg-cream-dark">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            className="relative aspect-[3/4] max-h-[560px] w-full"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Image
              src={images.bonfire}
              alt="The evening bonfire at Murk Estate"
              fill
              className="object-cover"
            />
          </motion.div>

          <div>
            <motion.p
              className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              {"What's included"}
            </motion.p>
            <motion.h2
              className="font-serif italic text-3xl md:text-5xl text-navy mb-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              {"Everything you need, nothing you don't"}
            </motion.h2>

            <motion.div
              className="grid sm:grid-cols-2 gap-x-6 gap-y-3"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              {inclusions.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-navy shrink-0 mt-0.5" />
                  <span className="text-navy">{item}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Rates */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-6">Rates</p>
            <h2 className="font-serif italic text-3xl md:text-5xl mb-6 text-navy">
              Take the whole estate
            </h2>
            <p className="text-lg text-navy/70 mb-8">
              Murk Estate is booked exclusively — one party at a time, so the ridge is yours for as
              long as you stay.
            </p>

            <div className="bg-white border border-navy/10 p-8 md:p-12 mb-8">
              <p className="text-sm tracking-widest uppercase text-navy/50 mb-2">From</p>
              <p className="font-serif text-4xl md:text-5xl mb-2 text-navy">
                {formatMoney(rates.perNight)}
              </p>
              <p className="text-navy/70">
                per night, for up to {plural(rates.includedGuests, "guest")}
              </p>
              <p className="text-sm text-navy/50 mt-4">
                {formatMoney(rates.extraGuestPerNight)} per extra guest per night. Sleeps up to{" "}
                {STAY.maxGuests} across the three rooms. Minimum{" "}
                {plural(STAY.minNights, "night")}.
              </p>
            </div>

            <Link
              href="/reserve"
              className="inline-block px-12 py-4 bg-navy text-white text-sm tracking-widest uppercase hover:bg-navy/90 transition-colors"
            >
              Check Availability
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
