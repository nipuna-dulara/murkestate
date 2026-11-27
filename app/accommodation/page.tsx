"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import { Check, Mountain } from "lucide-react"

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { MediaTile } from "@/components/media-tile"
import { MediaLightbox } from "@/components/media-lightbox"
import { useSettings } from "@/components/settings-provider"
import { CONTACT, STAY, formatMoney } from "@/lib/booking-config"
import { plural } from "@/lib/bookings"
import { DORMITORY, GARDEN_ROOM, MOUNTAIN_VIEW_ROOM, ROAD, type MediaItem } from "@/lib/media"

const images = {
  hero: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_1196_SnapseedCopy-C7v278byqMRwJ3pXvIDEwqJ25sH9d9.jpg",
  bonfire: "/photos/bonfire.jpg",
}

const inclusions = [
  "2 bedrooms with attached bathrooms",
  "1 dormitory with a shared bathroom",
  "Natural swimming pool with fresh spring water",
  "Fully equipped kitchen",
  "Gas and cooking facilities",
  "Chef available upon request",
  "BBQ facilities",
  "Camping experience with a campfire",
  "Spectacular panoramic mountain views",
  "A secluded private bungalow surrounded by nature",
]

const rooms = [
  {
    name: "The Mountain View Room",
    media: MOUNTAIN_VIEW_ROOM.items,
    description:
      "Wake to the hills coming out of the mist. Tall shuttered windows open onto the valley, and on a clear morning the light arrives pink before the sun does.",
    features: ["King size bed", "Attached bathroom", "Mountain and valley views", "Sleeps 2"],
  },
  {
    name: "The Garden Room",
    media: GARDEN_ROOM.items,
    description:
      "A quieter corner of the bungalow, opening straight onto the garden. Soft light, birdsong from first thing, and a few steps to the pool and the fire pit.",
    features: ["Queen size bed", "Attached bathroom", "Direct garden access", "Sleeps 2"],
  },
  {
    name: "The Dormitory",
    media: DORMITORY.items,
    description:
      "Built for groups travelling together — friends, families, climbers heading up early. Simple, comfortable and companionable, with the same view everyone else gets.",
    features: ["Sleeps up to 6", "Shared bathroom", "Best for groups", "Bring your own quiet"],
  },
]

export default function AccommodationPage() {
  const { rates, bank } = useSettings().settings
  const [viewer, setViewer] = useState<{ items: MediaItem[]; index: number } | null>(null)
  const view = (items: MediaItem[], index: number) => setViewer({ items, index })

  return (
    <main className="bg-cream text-navy">
      <Navigation />

      {/* Hero */}
      <section className="relative h-[70vh] overflow-hidden">
        <Image src={images.hero} alt="Murk Nature Resort at night" fill priority className="object-cover" />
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
            Murk Nature Resort is a secluded private bungalow on a mountain top, about two hours'
            drive from Colombo. There are three places to sleep — two bedrooms with attached
            bathrooms, one facing the mountains and one opening onto the garden, and a dormitory
            with a shared bathroom for groups. The package covers up to eight guests. What it does
            not have is a lobby, a restaurant or a concierge: you bring your own food, cook it in a
            fully equipped kitchen, and have the whole place to yourselves.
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
                <div className={index % 2 === 1 ? "md:order-2" : ""}>
                  {/* One large photo and two small; the rest open in the viewer */}
                  <div className="grid grid-cols-3 grid-rows-2 gap-2 aspect-[4/3]">
                    <MediaTile
                      item={room.media[0]}
                      fill
                      className="col-span-2 row-span-2"
                      onOpen={() => view(room.media, 0)}
                    />
                    <MediaTile item={room.media[1]} fill onOpen={() => view(room.media, 1)} />
                    <div className="relative">
                      <MediaTile item={room.media[2]} fill onOpen={() => view(room.media, 2)} />
                      {room.media.length > 3 && (
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy/45 font-serif text-2xl italic text-white">
                          +{room.media.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => view(room.media, 0)}
                    className="mt-4 text-xs tracking-widest uppercase text-navy/60 border-b border-navy/30 pb-1 hover:text-navy hover:border-navy transition-colors"
                  >
                    Look around — {plural(room.media.filter((item) => item.kind === "image").length, "photo")}
                    {room.media.some((item) => item.kind === "video") && " & a film"}
                  </button>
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
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.25fr] gap-12 lg:gap-16 items-center">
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
              An adventurous journey through scenic mountain trails — filmed on the way up. In the
              wet the stream runs across the rock and the last stretch turns to running water. A
              car, a van or a tuk-tuk will not make it, and we cannot tow one that tries.
            </p>
            <p className="text-white/70 leading-relaxed mb-4">
              Separate vehicle parking is available about 1 km from the resort. From there, walk up
              in daylight, come all the way in a genuine high-clearance 4x4, or book our 4x4
              transfer at {formatMoney(rates.transferPerVehicle)} per vehicle for up to{" "}
              {plural(rates.transferSeatsPerVehicle, "guest")}.
            </p>
            <p className="text-white/70 leading-relaxed mb-8">
              4WD transport is not included in the package price and must be arranged separately —
              decide before you book, not at the turn-off.
            </p>
            <Link
              href="/terms#access"
              className="inline-block px-8 py-3 border border-white text-sm tracking-widest uppercase hover:bg-white hover:text-navy transition-colors"
            >
              Read the access terms
            </Link>
          </motion.div>

          <motion.div
            className="-mx-6 md:-mx-12 lg:mx-0"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {/* Swipe sideways on phones; a staggered row of three on desktop */}
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-6 md:px-12 lg:px-0 pb-2 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {ROAD.items.map((clip, i) => (
                <figure
                  key={clip.src}
                  className={`w-[62%] sm:w-[40%] shrink-0 snap-center lg:w-auto ${i === 1 ? "lg:translate-y-10" : ""}`}
                >
                  <MediaTile item={clip} onOpen={() => view(ROAD.items, i)} />
                  <figcaption className="text-xs text-white/50 mt-3">{clip.caption}</figcaption>
                </figure>
              ))}
            </div>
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
              alt="The evening campfire at Murk Nature Resort"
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
              Your private getaway includes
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

            <motion.p
              className="mt-10 pl-4 border-l-2 border-navy/30 text-navy/70 leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <span className="font-medium text-navy">Food is not included.</span> Bring your own and
              cook in the kitchen, fire up the BBQ with your group, or ask us to arrange a chef.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Rates, and how to secure the dates */}
      <section className="py-24 md:py-32 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center max-w-3xl mx-auto mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-sm tracking-[0.3em] uppercase text-navy/50 mb-6">Rates</p>
            <h2 className="font-serif italic text-3xl md:text-5xl mb-6 text-navy">
              The whole place, just for you
            </h2>
            <p className="text-lg text-navy/70">
              Murk Nature Resort is booked exclusively — one party at a time, so the mountain top is
              yours for as long as you stay.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-6 md:gap-8 items-stretch">
            <motion.div
              className="bg-navy text-white p-8 md:p-12 flex flex-col justify-center text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-sm tracking-[0.3em] uppercase text-white/60 mb-4">Special package price</p>
              <p className="font-serif text-5xl md:text-6xl mb-3">{formatMoney(rates.perNight)}</p>
              <p className="text-white/80 text-lg">per night, for up to {plural(rates.includedGuests, "guest")}</p>
              <p className="text-sm text-white/55 mt-6 leading-relaxed">
                {rates.extraGuestPerNight > 0
                  ? `${formatMoney(rates.extraGuestPerNight)} per extra guest per night, up to ${STAY.maxGuests} in all.`
                  : `Sleeps up to ${STAY.maxGuests} in all.`}{" "}
                Food and 4WD transport are not included.
              </p>
              <div>
                <Link
                  href="/reserve"
                  className="inline-block mt-8 px-10 py-4 bg-white text-navy text-sm tracking-widest uppercase hover:bg-cream transition-colors"
                >
                  Check availability
                </Link>
              </div>
            </motion.div>

            <motion.div
              className="bg-white border border-navy/10 p-8 md:p-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="font-serif italic text-2xl md:text-3xl text-navy mb-6">Reservation &amp; payment</h3>
              <ul className="space-y-3 text-navy/80 mb-8">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-navy shrink-0 mt-0.5" />
                  <span>
                    An advance of <strong className="font-medium text-navy">{formatMoney(rates.advance)}</strong>{" "}
                    confirms your reservation. The balance is paid on arrival.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-navy shrink-0 mt-0.5" />
                  <span>
                    The advance is non-refundable for cancellations made less than 7 days before
                    your arrival date.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-navy shrink-0 mt-0.5" />
                  <span>Please share your payment slip once the advance has been made.</span>
                </li>
              </ul>

              <p className="text-xs tracking-[0.25em] uppercase text-navy/50 mb-3">Bank details for the advance</p>
              <dl className="divide-y divide-navy/10 border-y border-navy/10 text-sm">
                {[
                  ["Bank", bank.bankName],
                  ["Branch", bank.branch],
                  ["Account name", bank.accountName],
                  ["Account number", bank.accountNumber],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-navy/55">{label}</dt>
                    <dd className="font-medium text-navy text-right">{value}</dd>
                  </div>
                ))}
              </dl>

              <p className="text-sm text-navy/70 mt-6 leading-relaxed">
                Reservations &amp; inquiries:{" "}
                <a href={`tel:+${CONTACT.whatsapp}`} className="font-medium text-navy underline underline-offset-4">
                  {CONTACT.phone}
                </a>{" "}
                — call, or send your slip on{" "}
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-navy underline underline-offset-4"
                >
                  WhatsApp
                </a>
                .
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <MediaLightbox
        items={viewer?.items ?? []}
        index={viewer?.index ?? null}
        onIndexChange={(index) => setViewer(index === null || !viewer ? null : { ...viewer, index })}
      />

      <Footer />
    </main>
  )
}
